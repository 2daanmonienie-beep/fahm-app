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

    const { documentId }: ProcessRequest = await req.json()

    const { data: doc, error: docError } = await boltDatabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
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

    const language = detectLanguage(extractedText)
    const documentHash = await generateHash(extractedText)

    const { error: updateError } = await boltDatabase
      .from('documents')
      .update({
        extracted_text: extractedText,
        text_length: extractedText.length,
        language_detected: language,
        document_hash: documentHash,
        status: 'ready',
        processed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', documentId)

    if (updateError) throw updateError

    return new Response(
      JSON.stringify({ success: true, documentId, language, textLength: extractedText.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Processing error:', error)
    
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
