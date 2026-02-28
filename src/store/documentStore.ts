import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Document } from '../types/app.types'

interface DocumentState {
  documents: Document[]
  currentDocument: Document | null
  loading: boolean
  loadDocuments: () => Promise<void>
  uploadDocument: (file: File) => Promise<Document>
  selectDocument: (documentId: string) => void
  deleteDocument: (documentId: string) => Promise<void>
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  currentDocument: null,
  loading: false,

  loadDocuments: async () => {
    set({ loading: true })
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    set({
      documents: data.map((doc: any) => ({
        id: doc.id,
        userId: doc.user_id,
        filename: doc.filename,
        filePath: doc.file_path,
        fileSize: doc.file_size,
        fileType: doc.file_type,
        extractedText: doc.extracted_text,
        textLength: doc.text_length,
        languageDetected: doc.language_detected,
        status: doc.status,
        processingError: doc.processing_error,
        documentHash: doc.document_hash,
        createdAt: doc.created_at,
        processedAt: doc.processed_at,
        updatedAt: doc.updated_at,
      })),
      loading: false
    })
  },

  uploadDocument: async (file: File) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const MAX_FILE_SIZE = 10 * 1024 * 1024
    const ALLOWED_TYPES = ['application/pdf', 'text/plain']
    const ALLOWED_EXTENSIONS = ['.pdf', '.txt']

    if (file.size > MAX_FILE_SIZE) {
      throw new Error('File size exceeds 10MB limit')
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Invalid file type. Only PDF and TXT files are allowed')
    }

    const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))
    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      throw new Error('Invalid file extension. Only .pdf and .txt files are allowed')
    }

    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const filePath = `${user.id}/${Date.now()}_${sanitizedName}`

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    const { data, error } = await (supabase as any)
      .from('documents')
      .insert([{
        user_id: user.id,
        filename: file.name,
        file_path: filePath,
        file_size: file.size,
        file_type: file.type,
        status: 'processing',
      }])
      .select()
      .single()

    if (error) throw error

    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process_document`
    const { data: { session } } = await supabase.auth.getSession()

    await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session?.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ documentId: data.id }),
    })

    await get().loadDocuments()

    return {
      id: data.id,
      userId: data.user_id,
      filename: data.filename,
      filePath: data.file_path,
      fileSize: data.file_size,
      fileType: data.file_type,
      extractedText: data.extracted_text,
      textLength: data.text_length,
      languageDetected: data.language_detected,
      status: data.status,
      processingError: data.processing_error,
      documentHash: data.document_hash,
      createdAt: data.created_at,
      processedAt: data.processed_at,
      updatedAt: data.updated_at,
    }
  },

  selectDocument: (documentId: string) => {
    const doc = get().documents.find(d => d.id === documentId)
    set({ currentDocument: doc || null })
  },

  deleteDocument: async (documentId: string) => {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', documentId)

    if (error) throw error
    await get().loadDocuments()
  },
}))
