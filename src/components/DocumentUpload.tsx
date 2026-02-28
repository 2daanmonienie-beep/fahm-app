import { useState } from 'react'
import { useDocumentStore } from '../store/documentStore'

export function DocumentUpload() {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const { uploadDocument, loadDocuments } = useDocumentStore()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')

    try {
      await uploadDocument(file)
      await loadDocuments()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الملف')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      <h2 style={{
        fontSize: '20px',
        fontWeight: 600,
        marginBottom: '16px',
        color: '#1a202c'
      }}>رفع مستند جديد</h2>

      <div style={{
        border: '2px dashed #cbd5e0',
        borderRadius: '8px',
        padding: '32px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'border-color 0.2s'
      }}>
        <input
          type="file"
          onChange={handleFileChange}
          disabled={uploading}
          accept=".pdf,.txt"
          style={{
            display: 'block',
            margin: '0 auto',
            cursor: 'pointer'
          }}
        />
        <p style={{
          marginTop: '16px',
          color: '#718096',
          fontSize: '14px'
        }}>
          {uploading ? 'جاري الرفع...' : 'اختر ملف PDF أو TXT (حد أقصى 10MB)'}
        </p>
      </div>

      {error && (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          background: '#fed7d7',
          color: '#c53030',
          borderRadius: '8px',
          fontSize: '14px'
        }}>{error}</div>
      )}
    </div>
  )
}
