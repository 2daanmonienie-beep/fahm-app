import { Header } from '../components/Header'
import { DocumentUpload } from '../components/DocumentUpload'
import { DocumentList } from '../components/DocumentList'
import { AIChat } from '../components/AIChat'
import { MetricsDashboard } from '../components/MetricsDashboard'

export default function Dashboard() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#f7fafc',
      fontFamily: 'Cairo, sans-serif'
    }}>
      <Header />

      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '32px'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <DocumentUpload />
            <DocumentList />
          </div>

          <div>
            <AIChat />
          </div>
        </div>

        <MetricsDashboard />
      </main>
    </div>
  )
}
