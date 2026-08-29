import { Link, useNavigate, useLocation } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)',
      padding: '0 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '64px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '24px' }}>🏦</span>
        <span style={{ color: 'white', fontWeight: 'bold', fontSize: '20px' }}>
          AccountPro
        </span>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        {[
          { path: '/', label: '📊 Dashboard' },
          { path: '/transactions', label: '💳 Transactions' },
          { path: '/transfer', label: '🔄 Transfer' },
          { path: '/profile', label: '👤 Profile' },
        ].map(({ path, label }) => (
          <Link
            key={path}
            to={path}
            style={{
              color: isActive(path) ? '#FFD700' : 'rgba(255,255,255,0.85)',
              textDecoration: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: isActive(path) ? 'bold' : 'normal',
              background: isActive(path) ? 'rgba(255,255,255,0.15)' : 'transparent',
              transition: 'all 0.2s',
              fontSize: '14px'
            }}
          >
            {label}
          </Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '14px' }}>
          👋 {localStorage.getItem('username') || 'User'}
        </span>
        <button
          onClick={handleLogout}
          style={{
            background: 'rgba(255,255,255,0.15)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.3)',
            padding: '8px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;