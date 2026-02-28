import { useEffect } from 'react'
import { useDocumentStore } from '../store/documentStore'

export function DocumentList() {
  const { documents, currentDocument, loading, loadDocuments, selectDocument, deleteDocument } = useDocumentStore()

  useEffect(() => {
    loadDocuments()
  }, [])

  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>جاري التحميل...</div>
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
      }}>المستندات</h2>

      {documents.length === 0 ? (
        <p style={{ color: '#718096', fontSize: '14px' }}>لا توجد مستندات بعد</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {documents.map(doc => (
            <div
              key={doc.id}
              onClick={() => selectDocument(doc.id)}
              style={{
                padding: '16px',
                border: currentDocument?.id === doc.id ? '2px solid #667eea' : '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: currentDocument?.id === doc.id ? '#f7fafc' : 'white'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#1a202c',
                    marginBottom: '4px'
                  }}>{doc.filename}</div>
                  <div style={{
                    fontSize: '12px',
                    color: '#718096'
                  }}>
                    {doc.status === 'ready' && `${doc.textLength} حرف - ${doc.languageDetected}`}
                    {doc.status === 'processing' && 'جاري المعالجة...'}
                    {doc.status === 'error' && 'خطأ في المعالجة'}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteDocument(doc.id)
                  }}
                  style={{
                    padding: '6px 12px',
                    background: '#fed7d7',
                    color: '#c53030',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
