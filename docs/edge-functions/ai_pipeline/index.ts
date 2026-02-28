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

function chunkText(text: string, maxChunkSize: number = 2000): string[] {
  const sentences = text.split(/[.!?،؟]\s+/)
  const chunks: string[] = []
  let currentChunk = ''

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChunkSize) {
      if (currentChunk) chunks.push(currentChunk.trim())
      currentChunk = sentence
    } else {
      currentChunk += (currentChunk ? ' ' : '') + sentence
    }
  }

  if (currentChunk) chunks.push(currentChunk.trim())
  return chunks
}

function findRelevantChunks(chunks: string[], question: string, maxChunks: number = 3): string[] {
  const questionWords = question.toLowerCase().split(/\s+/).filter(w => w.length > 3)

  const scoredChunks = chunks.map(chunk => {
    const chunkLower = chunk.toLowerCase()
    const score = questionWords.reduce((acc, word) => {
      return acc + (chunkLower.includes(word) ? 1 : 0)
    }, 0)
    return { chunk, score }
  })

  scoredChunks.sort((a, b) => b.score - a.score)
  return scoredChunks.slice(0, maxChunks).map(sc => sc.chunk)
}

async function callOpenAI(prompt: string, tier: string, apiKey: string, language: string): Promise<{
  response: string
  inputTokens: number
  outputTokens: number
  cost: number
}> {
  const systemPrompt = language === 'ar' || language === 'unknown'
    ? 'أنت مساعد ذكي متخصص في الإجابة على الأسئلة بناءً على المستندات المقدمة. أجب دائماً بالدارجة الجزائرية أو العربية الفصحى. كن دقيقاً ومحدداً وتجنب الإجابات الغامضة.'
    : 'Vous êtes un assistant IA qui répond aux questions basées sur les documents fournis. Répondez toujours en français. Soyez précis et évitez les réponses vagues.'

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
      temperature: tier === 'premium' ? 0.15 : 0.2,
      max_tokens: tier === 'premium' ? 2000 : 500,
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.statusText}`)
  }

  const data: OpenAIResponse = await response.json()
  const cost = calculateCost(data.usage.prompt_tokens, data.usage.completion_tokens)

  return {
    response: data.choices[0].message.content,
    inputTokens: data.usage.prompt_tokens,
    outputTokens: data.usage.completion_tokens,
    cost,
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

    if (tierData.requests_used_this_month >= tierData.monthly_request_limit) {
      throw new Error('Monthly request limit reached')
    }

    const questionHash = await generateHash(question)
    const cacheKey = `${doc.document_hash}:${questionHash}`

    const { data: cached } = await boltDatabase
      .from('response_cache')
      .select('*')
      .eq('cache_key', cacheKey)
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

      await boltDatabase.rpc('increment_request_usage', { p_user_id: user.id })

      const responseTime = Date.now() - startTime

      return new Response(
        JSON.stringify({
          response: cached.response_text,
          language: cached.response_language,
          qualityScore: cached.quality_score,
          cacheHit: true,
          responseTimeMs: responseTime,
          cost: 0,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const chunks = chunkText(doc.extracted_text || '', 2000)
    const relevantChunks = findRelevantChunks(chunks, question, tierData.tier === 'premium' ? 5 : 3)
    const contextText = relevantChunks.join('\n\n')

    const prompt = `Context from document:\n${contextText}\n\nQuestion: ${question}`

    let result = await callOpenAI(prompt, tierData.tier, openaiKey, doc.language_detected || 'ar')
    let qualityScore = validateResponse(result.response, doc.language_detected || 'ar')
    let retryCount = 0

    if (tierData.tier === 'premium' && qualityScore < 0.6 && retryCount < 2) {
      retryCount++
      result = await callOpenAI(prompt, tierData.tier, openaiKey, doc.language_detected || 'ar')
      qualityScore = validateResponse(result.response, doc.language_detected || 'ar')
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

    await boltDatabase.rpc('increment_request_usage', { p_user_id: user.id })

    const responseTime = Date.now() - startTime

    return new Response(
      JSON.stringify({
        response: result.response,
        language: doc.language_detected,
        qualityScore,
        cacheHit: false,
        responseTimeMs: responseTime,
        cost: result.cost,
        retryCount,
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
