import { Link, useLocation, useNavigate } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/campaigns', label: 'Campaigns' },
  { to: '/workflows', label: 'Workflows' },
]

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const user = (() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}') } catch { return {} }
  })()

  return (
    <nav style={{
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      height: '56px',
      gap: '8px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow)',
    }}>
      <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-primary)', marginRight: '24px' }}>
        MarketAuto
      </span>
      {links.map(link => (
        <Link
          key={link.to}
          to={link.to}
          style={{
            padding: '6px 12px',
            borderRadius: 'var(--radius)',
            fontSize: '0.875rem',
            fontWeight: 500,
            color: location.pathname === link.to ? 'var(--color-primary)' : 'var(--color-text-muted)',
            background: location.pathname === link.to ? '#ede9fe' : 'transparent',
          }}
        >
          {link.label}
        </Link>
      ))}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{user.email}</span>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  )
}
