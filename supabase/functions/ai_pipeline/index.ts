import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "npm:@supabase/supabase-js@2.39.3"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
}

interface PipelineRequest {
  documentId: string
  question: string
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

function generateHash(text: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(text.toLowerCase().trim())
  return crypto.subtle.digest('SHA-256', data)
    .then(hash => Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join(''))
}

function calculateCost(inputTokens: number, outputTokens: number): number {
  const INPUT_COST = 0.01 / 1000
  const OUTPUT_COST = 0.03 / 1000
  return (inputTokens * INPUT_COST) + (outputTokens * OUTPUT_COST)
}

function validateResponse(response: string, language: string): number {
  const length = response.length
  const notTooShort = length > 20
  const notTooLong = length < 5000

  const arabicChars = (response.match(/[\u0600-\u06FF]/g) || []).length
  const latinChars = (response.match(/[a-zA-Z]/g) || []).length
  const totalChars = arabicChars + latinChars

  const hasArabicPunctuation = response.includes('،') || response.includes('؟')
  const hasLatinPunctuation = response.includes('.') || response.includes('?')
  const hasProperStructure = hasArabicPunctuation || hasLatinPunctuation

  const languageMatch = language === 'ar'
    ? (totalChars > 0 ? arabicChars / totalChars > 0.5 : false)
    : (totalChars > 0 ? latinChars / totalChars > 0.5 : false)

  const vagueTerms = ['maybe', 'perhaps', 'possibly', 'might', 'could be', 'قد', 'ربما', 'من الممكن']
  const vagueCount = vagueTerms.filter(term => response.toLowerCase().includes(term)).length
  const isNotVague = vagueCount < 3

  let score = 0
  if (notTooShort) score += 0.2
  if (notTooLong) score += 0.15
  if (hasProperStructure) score += 0.25
  if (languageMatch) score += 0.25
  if (isNotVague) score += 0.15

  return Math.min(score, 1.0)
}

function chunkText(text: string, maxChunkSize: number = 1500): string[] {
  const paragraphs = text.split(/\n\n+/)
  const chunks: string[] = []
  let currentChunk = ''

  for (const paragraph of paragraphs) {
    const trimmedPara = paragraph.trim()
    if (!trimmedPara) continue

    if ((currentChunk + '\n\n' + trimmedPara).length > maxChunkSize) {
      if (currentChunk) {
        chunks.push(currentChunk.trim())
      }

      if (trimmedPara.length > maxChunkSize) {
        const sentences = trimmedPara.split(/(?<=[.!?،؟])\s+/)
        let sentenceChunk = ''

        for (const sentence of sentences) {
          if ((sentenceChunk + ' ' + sentence).length > maxChunkSize) {
            if (sentenceChunk) chunks.push(sentenceChunk.trim())
            sentenceChunk = sentence
          } else {
            sentenceChunk += (sentenceChunk ? ' ' : '') + sentence
          }
        }

        if (sentenceChunk) {
          currentChunk = sentenceChunk
        }
      } else {
        currentChunk = trimmedPara
      }
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + trimmedPara
    }
  }

  if (currentChunk) chunks.push(currentChunk.trim())

  return chunks.filter(chunk => chunk.length > 0)
}

function findRelevantChunks(chunks: string[], question: string, maxChunks: number = 3): string[] {
  const questionWords = question.toLowerCase().split(/\s+/).filter(w => w.length > 2)

  const stopWords = new Set([
    'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 'to', 'for',
    'من', 'في', 'على', 'إلى', 'عن', 'هو', 'هي', 'ما', 'هل', 'كيف', 'أين', 'متى', 'لماذا',
    'le', 'la', 'les', 'un', 'une', 'de', 'du', 'des', 'et', 'ou', 'mais', 'dans', 'pour', 'sur'
  ])

  const keywordList = questionWords.filter(w => !stopWords.has(w))

  if (keywordList.length === 0) {
    return chunks.slice(0, maxChunks)
  }

  const scoredChunks = chunks.map(chunk => {
    const chunkLower = chunk.toLowerCase()

    let keywordScore = 0
    let positionBonus = 0
    let densityScore = 0

    keywordList.forEach((word, idx) => {
      const count = (chunkLower.match(new RegExp(word, 'g')) || []).length
      keywordScore += count * (keywordList.length - idx)

      const firstIndex = chunkLower.indexOf(word)
      if (firstIndex !== -1 && firstIndex < 200) {
        positionBonus += 2
      }
    })

    const keywordDensity = keywordScore / (chunk.length / 100)
    densityScore = Math.min(keywordDensity, 10)

    const totalScore = keywordScore + positionBonus + densityScore

    return { chunk, score: totalScore }
  })

  scoredChunks.sort((a, b) => b.score - a.score)

  const selectedChunks = scoredChunks.slice(0, maxChunks)

  if (selectedChunks.length > 0 && selectedChunks[0].score === 0) {
    return chunks.slice(0, Math.min(maxChunks, chunks.length))
  }

  return selectedChunks.map(sc => sc.chunk)
}

async function callOpenAI(prompt: string, tier: string, apiKey: string, language: string): Promise<{
  response: string
  inputTokens: number
  outputTokens: number
  cost: number
}> {
  const systemPrompt = language === 'ar' || language === 'unknown'
    ? `أنت مساعد ذكي متخصص في تحليل المستندات. قواعد صارمة:
1. أجب فقط بناءً على المحتوى المقدم في السياق
2. إذا لم تجد الإجابة في المستند، قل بوضوح "المعلومة غير موجودة في المستند"
3. لا تضف معلومات من معرفتك العامة
4. استخدم الدارجة الجزائرية أو العربية الفصحى
5. اقتبس من المستند مباشرة عند الإمكان`
    : `Vous êtes un assistant IA spécialisé dans l'analyse de documents. Règles strictes:
1. Répondez uniquement en fonction du contenu fourni dans le contexte
2. Si vous ne trouvez pas la réponse dans le document, dites clairement "L'information n'est pas dans le document"
3. N'ajoutez pas d'informations de vos connaissances générales
4. Citez directement le document quand possible`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: tier === 'premium' ? 'gpt-4-turbo' : 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: tier === 'premium' ? 0.1 : 0.15,
        max_tokens: tier === 'premium' ? 2000 : 500,
      }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'Unknown error')
      throw new Error(`OpenAI API error: ${response.status} ${errorBody}`)
    }

    const data: OpenAIResponse = await response.json()

    if (!data.choices?.[0]?.message?.content) {
      throw new Error('Invalid OpenAI response format')
    }

    const cost = calculateCost(data.usage.prompt_tokens, data.usage.completion_tokens)

    return {
      response: data.choices[0].message.content,
      inputTokens: data.usage.prompt_tokens,
      outputTokens: data.usage.completion_tokens,
      cost,
    }
  } catch (error) {
    clearTimeout(timeoutId)
    if (error.name === 'AbortError') {
      throw new Error('OpenAI request timeout after 30s')
    }
    throw error
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders })
  }

  const startTime = Date.now()

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const openaiKey = Deno.env.get('OPENAI_API_KEY')

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase configuration')
    }

    if (!openaiKey) {
      throw new Error('Missing OpenAI API key')
    }

    const boltDatabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) throw new Error('No authorization header')

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await boltDatabase.auth.getUser(token)
    if (userError || !user) throw new Error('Unauthorized')

    const { documentId, question }: PipelineRequest = await req.json()

    const { data: doc } = await boltDatabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .eq('user_id', user.id)
      .single()

    if (!doc) throw new Error('Document not found')

    const { data: tierData } = await boltDatabase
      .from('user_tiers')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!tierData) throw new Error('User tier not found')

    const { data: canProceed } = await boltDatabase.rpc('increment_request_usage_atomic', { p_user_id: user.id })

    if (!canProceed) {
      throw new Error('Monthly request limit reached')
    }

    const questionHash = await generateHash(question)
    const cacheKey = `${user.id}:${doc.document_hash}:${questionHash}`

    const { data: cached } = await boltDatabase
      .from('response_cache')
      .select('*')
      .eq('cache_key', cacheKey)
      .eq('user_id', user.id)
      .gte('expires_at', new Date().toISOString())
      .maybeSingle()

    if (cached) {
      await boltDatabase
        .from('response_cache')
        .update({
          hit_count: cached.hit_count + 1,
          last_accessed_at: new Date().toISOString()
        })
        .eq('id', cached.id)

      const responseTime = Date.now() - startTime

      return new Response(
        JSON.stringify({
          response_text: cached.response_text,
          language: cached.response_language,
          quality_score: cached.quality_score,
          cache_hit: true,
          response_time_ms: responseTime,
          cost_usd: 0,
          retry_count: 0,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!doc.extracted_text || doc.extracted_text.trim().length < 50) {
      throw new Error('Document has no valid text content')
    }

    const chunks = chunkText(doc.extracted_text, 1500)
    const relevantChunks = findRelevantChunks(chunks, question, tierData.tier === 'premium' ? 5 : 3)
    const contextText = relevantChunks.join('\n\n---\n\n')

    const prompt = `Document Context:\n${contextText}\n\n---\n\nUser Question: ${question}\n\nInstructions: Answer ONLY based on the context above. If the answer is not in the context, say so clearly.`

    let result
    let qualityScore = 0
    let retryCount = 0
    const maxRetries = tierData.tier === 'premium' ? 2 : 1

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        result = await callOpenAI(prompt, tierData.tier, openaiKey, doc.language_detected || 'ar')
        qualityScore = validateResponse(result.response, doc.language_detected || 'ar')

        if (qualityScore >= 0.6 || attempt === maxRetries) {
          retryCount = attempt
          break
        }

        retryCount = attempt + 1
      } catch (error) {
        if (attempt === maxRetries) {
          throw new Error(`OpenAI failed after ${maxRetries + 1} attempts: ${error.message}`)
        }
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)))
        continue
      }
    }

    if (!result) {
      throw new Error('Failed to get valid response from OpenAI')
    }

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + (tierData.tier === 'premium' ? 30 : 7))

    await boltDatabase
      .from('response_cache')
      .insert({
        cache_key: cacheKey,
        document_hash: doc.document_hash,
        question_hash: questionHash,
        response_text: result.response,
        response_language: doc.language_detected,
        quality_score: qualityScore,
        tier_used: tierData.tier,
        expires_at: expiresAt.toISOString(),
        api_calls_used: retryCount + 1,
        total_cost_usd: result.cost,
        user_id: user.id,
        document_id: documentId,
      })

    await boltDatabase
      .from('api_usage_log')
      .insert({
        user_id: user.id,
        api_endpoint: 'openai.com/v1/chat/completions',
        request_type: 'completion',
        model_used: tierData.tier === 'premium' ? 'gpt-4-turbo' : 'gpt-3.5-turbo',
        temperature: tierData.tier === 'premium' ? 0.15 : 0.2,
        status: 'success',
        quality_score: qualityScore,
        response_time_ms: Date.now() - startTime,
        input_tokens: result.inputTokens,
        output_tokens: result.outputTokens,
        cost_usd: result.cost,
        cache_hit: false,
        retry_count: retryCount,
      })

    const responseTime = Date.now() - startTime

    return new Response(
      JSON.stringify({
        response_text: result.response,
        language: doc.language_detected,
        quality_score: qualityScore,
        cache_hit: false,
        response_time_ms: responseTime,
        cost_usd: result.cost,
        retry_count: retryCount,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Pipeline error:', error)

    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
