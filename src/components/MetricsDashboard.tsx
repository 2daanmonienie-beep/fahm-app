import { useEffect } from 'react'
import { useMetricsStore } from '../store/metricsStore'

export function MetricsDashboard() {
  const { metrics, loading, loadMetrics } = useMetricsStore()

  useEffect(() => {
    loadMetrics()
  }, [])

  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>جاري التحميل...</div>
  }

  if (!metrics) {
    return null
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
        marginBottom: '20px',
        color: '#1a202c'
      }}>إحصائيات الاستخدام</h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px'
      }}>
        <div style={{
          padding: '16px',
          background: '#f7fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ fontSize: '12px', color: '#718096', marginBottom: '4px' }}>
            إجمالي الطلبات
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#1a202c' }}>
            {metrics.totalRequests}
          </div>
        </div>

        <div style={{
          padding: '16px',
          background: '#f0fff4',
          borderRadius: '8px',
          border: '1px solid #c6f6d5'
        }}>
          <div style={{ fontSize: '12px', color: '#22543d', marginBottom: '4px' }}>
            نسبة الذاكرة المؤقتة
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#22543d' }}>
            {metrics.cacheHitRate.toFixed(1)}%
          </div>
        </div>

        <div style={{
          padding: '16px',
          background: '#fffaf0',
          borderRadius: '8px',
          border: '1px solid #fbd38d'
        }}>
          <div style={{ fontSize: '12px', color: '#7c2d12', marginBottom: '4px' }}>
            التكلفة الإجمالية
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#7c2d12' }}>
            ${metrics.totalCost.toFixed(3)}
          </div>
        </div>

        <div style={{
          padding: '16px',
          background: '#fef5e7',
          borderRadius: '8px',
          border: '1px solid #f9e79f'
        }}>
          <div style={{ fontSize: '12px', color: '#7d6608', marginBottom: '4px' }}>
            التكلفة المتجنبة
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#7d6608' }}>
            ${metrics.avoidedCost.toFixed(3)}
          </div>
        </div>

        <div style={{
          padding: '16px',
          background: '#ebf8ff',
          borderRadius: '8px',
          border: '1px solid #90cdf4'
        }}>
          <div style={{ fontSize: '12px', color: '#2c5282', marginBottom: '4px' }}>
            استدعاءات API
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#2c5282' }}>
            {metrics.totalApiCalls}
          </div>
        </div>

        <div style={{
          padding: '16px',
          background: '#fef5f1',
          borderRadius: '8px',
          border: '1px solid #fed7d7'
        }}>
          <div style={{ fontSize: '12px', color: '#742a2a', marginBottom: '4px' }}>
            إخفاقات الذاكرة
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#742a2a' }}>
            {metrics.cacheMisses}
          </div>
        </div>
      </div>
    </div>
  )
}
