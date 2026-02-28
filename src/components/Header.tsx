import { useAuthStore } from '../store/authStore'

export function Header() {
  const { user, userTier, signOut } = useAuthStore()

  return (
    <header style={{
      background: 'white',
      borderBottom: '1px solid #e2e8f0',
      padding: '16px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 700,
          color: '#1a202c',
          margin: 0
        }}>FAHM AI</h1>
        <p style={{
          fontSize: '12px',
          color: '#718096',
          margin: 0
        }}>فهم الذكاء الاصطناعي</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {userTier && (
          <div style={{
            padding: '8px 16px',
            background: userTier.tier === 'premium' ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' : '#e2e8f0',
            color: userTier.tier === 'premium' ? 'white' : '#2d3748',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 600
          }}>
            {userTier.tier === 'premium' ? 'بريميوم' : 'مجاني'}
            {' - '}
            {userTier.requestsUsedThisMonth} / {userTier.monthlyRequestLimit}
          </div>
        )}

        <div style={{
          fontSize: '14px',
          color: '#718096'
        }}>
          {user?.email}
        </div>

        <button
          onClick={() => signOut()}
          style={{
            padding: '8px 16px',
            background: '#e2e8f0',
            color: '#2d3748',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background 0.2s'
          }}
        >
          تسجيل الخروج
        </button>
      </div>
    </header>
  )
}
