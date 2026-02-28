import { useState } from 'react'
import { useAIStore } from '../store/aiStore'
import { useDocumentStore } from '../store/documentStore'
import { useAuthStore } from '../store/authStore'

export function AIChat() {
  const [question, setQuestion] = useState('')
  const { responses, loading, askQuestion } = useAIStore()
  const { currentDocument } = useDocumentStore()
  const { userTier } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentDocument || !question.trim()) return

    try {
      await askQuestion(currentDocument.id, question)
      setQuestion('')
    } catch (err) {
      console.error('Failed to ask question:', err)
    }
  }

  if (!currentDocument) {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '48px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}>
        <p style={{ color: '#718096', fontSize: '16px' }}>
          اختر مستندًا لبدء طرح الأسئلة
        </p>
      </div>
    )
  }

  if (currentDocument.status !== 'ready') {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '48px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}>
        <p style={{ color: '#718096', fontSize: '16px' }}>
          {currentDocument.status === 'processing' ? 'جاري معالجة المستند...' : 'خطأ في معالجة المستند'}
        </p>
      </div>
    )
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      display: 'flex',
      flexDirection: 'column',
      height: '600px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        paddingBottom: '16px',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: 600,
          color: '#1a202c',
          margin: 0
        }}>اسأل عن المستند</h2>
        <div style={{
          padding: '6px 12px',
          background: userTier?.tier === 'premium' ? '#c6f6d5' : '#bee3f8',
          color: userTier?.tier === 'premium' ? '#22543d' : '#2c5282',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 600
        }}>
          {userTier?.tier === 'premium' ? 'بريميوم - دقة عالية' : 'مجاني - دقة عادية'}
        </div>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        marginBottom: '16px',
        padding: '16px',
        background: '#f7fafc',
        borderRadius: '8px'
      }}>
        {responses.length === 0 ? (
          <div style={{
            textAlign: 'center',
            color: '#718096',
            fontSize: '14px',
            padding: '48px 0'
          }}>
            لم تطرح أي سؤال بعد
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {responses.map((item, idx) => (
              <div key={idx}>
                <div style={{
                  background: '#667eea',
                  color: 'white',
                  padding: '12px 16px',
                  borderRadius: '12px 12px 0 0',
                  fontSize: '14px',
                  fontWeight: 600
                }}>
                  {item.question}
                </div>
                <div style={{
                  background: 'white',
                  padding: '16px',
                  borderRadius: '0 0 12px 12px',
                  border: '1px solid #e2e8f0',
                  borderTop: 'none'
                }}>
                  <div style={{
                    fontSize: '15px',
                    lineHeight: '1.6',
                    color: '#2d3748',
                    marginBottom: '12px',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {item.response.responseText}
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    fontSize: '12px',
                    color: '#718096',
                    flexWrap: 'wrap'
                  }}>
                    <span>جودة: {item.response.qualityScore}%</span>
                    <span>وقت: {item.response.responseTime}ms</span>
                    <span>تكلفة: ${item.response.cost.toFixed(4)}</span>
                    {item.response.cacheHit && <span style={{ color: '#38a169' }}>من الذاكرة المؤقتة</span>}
                    {item.response.retryCount > 0 && <span>إعادة: {item.response.retryCount}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '12px' }}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="اكتب سؤالك هنا..."
          disabled={loading}
          style={{
            flex: 1,
            padding: '12px 16px',
            border: '2px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none'
          }}
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          style={{
            padding: '12px 24px',
            background: loading ? '#cbd5e0' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'جاري...' : 'إرسال'}
        </button>
      </form>
    </div>
  )
}
