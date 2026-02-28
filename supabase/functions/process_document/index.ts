import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "npm:@supabase/supabase-js@2.39.3"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
}

interface ProcessRequest {
  documentId: string
}

function detectLanguage(text: string): string {
  const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length
  const latinChars = (text.match(/[a-zA-Z]/g) || []).length
  const total = arabicChars + latinChars
  
  if (total === 0) return 'unknown'
  if (arabicChars / total > 0.3) return 'ar'
  return 'fr'
}

function generateHash(text: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(text.toLowerCase().trim())
  return crypto.subtle.digest('SHA-256', data)
    .then(hash => Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join(''))
}

async function extractTextFromPdf(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const bytes = new Uint8Array(arrayBuffer)
    const text: string[] = []
    let inText = false
    let currentText = ''

    for (let i = 0; i < bytes.length - 1; i++) {
      if (bytes[i] === 0x42 && bytes[i + 1] === 0x54) {
        inText = true
        i++
        continue
      }

      if (bytes[i] === 0x45 && bytes[i + 1] === 0x54) {
        inText = false
        if (currentText.trim()) {
          text.push(currentText.trim())
        }
        currentText = ''
        i++
        continue
      }

      if (inText && bytes[i] >= 32 && bytes[i] <= 126) {
        currentText += String.fromCharCode(bytes[i])
      }
    }

    return text.join(' ').replace(/\s+/g, ' ').trim()
  } catch {
    return ''
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders })
  }

  try {
    const boltDatabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) throw new Error('No authorization header')

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await boltDatabase.auth.getUser(token)
    if (userError || !user) throw new Error('Unauthorized')

    const { documentId }: ProcessRequest = await req.json()

    const { data: doc, error: docError } = await boltDatabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .eq('user_id', user.id)
      .single()

    if (docError) throw docError

    const { data: fileData } = await boltDatabase.storage
      .from('documents')
      .download(doc.file_path)

    if (!fileData) throw new Error('File not found')

    let extractedText = ''

    if (doc.file_type === 'application/pdf') {
      const arrayBuffer = await fileData.arrayBuffer()
      extractedText = await extractTextFromPdf(arrayBuffer)
    } else if (doc.file_type?.startsWith('text/')) {
      extractedText = await fileData.text()
    } else {
      throw new Error('Unsupported file type')
    }

    const cleanedText = extractedText.trim()

    if (!cleanedText || cleanedText.length < 50) {
      await boltDatabase
        .from('documents')
        .update({
          status: 'error',
          processing_error: 'Document appears empty or text extraction failed. Please upload a different file or ensure the PDF contains readable text.',
          updated_at: new Date().toISOString()
        })
        .eq('id', documentId)

      throw new Error('Document text too short or empty. Minimum 50 characters required.')
    }

    if (cleanedText.length > 500000) {
      await boltDatabase
        .from('documents')
        .update({
          status: 'error',
          processing_error: 'Document too large. Maximum 500,000 characters allowed.',
          updated_at: new Date().toISOString()
        })
        .eq('id', documentId)

      throw new Error('Document exceeds maximum size of 500,000 characters')
    }

    const language = detectLanguage(cleanedText)
    const documentHash = await generateHash(cleanedText)

    const { error: updateError } = await boltDatabase
      .from('documents')
      .update({
        extracted_text: cleanedText,
        text_length: cleanedText.length,
        language_detected: language,
        document_hash: documentHash,
        status: 'ready',
        processed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', documentId)

    if (updateError) throw updateError

    return new Response(
      JSON.stringify({ success: true, documentId, language, textLength: cleanedText.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Processing error:', error)

    const { documentId } = await req.json().catch(() => ({ documentId: null }))

    if (documentId) {
      try {
        await createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        )
          .from('documents')
          .update({
            status: 'error',
            processing_error: error.message,
            updated_at: new Date().toISOString()
          })
          .eq('id', documentId)
      } catch {}
    }

    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
