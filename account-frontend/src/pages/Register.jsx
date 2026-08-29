import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';

function Register() {
  const [form, setForm] = useState({
    username: '', email: '', password: '',
    fullName: '', phoneNumber: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await API.post('/auth/register', form);
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Rohit Kumar Singh' },
    { name: 'username', label: 'Username', type: 'text', placeholder: 'rohitkumar' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'rohit@gmail.com' },
    { name: 'phoneNumber', label: 'Phone Number', type: 'text', placeholder: '9135008273' },
    { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'white', borderRadius: '16px', padding: '40px',
        width: '100%', maxWidth: '480px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🏦</div>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e3a5f' }}>Create Account</h1>
          <p style={{ color: '#666', marginTop: '4px' }}>Join AccountPro today</p>
        </div>

        {error && (
          <div style={{
            background: '#fee2e2', color: '#dc2626', padding: '12px',
            borderRadius: '8px', marginBottom: '16px', fontSize: '14px'
          }}>❌ {error}</div>
        )}
        {success && (
          <div style={{
            background: '#d1fae5', color: '#065f46', padding: '12px',
            borderRadius: '8px', marginBottom: '16px', fontSize: '14px'
          }}>✅ {success}</div>
        )}

        <form onSubmit={handleSubmit}>
          {fields.map(({ name, label, type, placeholder }) => (
            <div key={name} style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                {label}
              </label>
              <input
                name={name}
                type={type}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                required
                style={{
                  width: '100%', padding: '12px', border: '2px solid #e5e7eb',
                  borderRadius: '8px', fontSize: '15px', outline: 'none'
                }}
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '14px', marginTop: '8px',
              background: loading ? '#93c5fd' : 'linear-gradient(135deg, #1e3a5f, #2d6a9f)',
              color: 'white', border: 'none', borderRadius: '8px',
              fontSize: '16px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', color: '#666' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#2d6a9f', fontWeight: 'bold' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;