import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [accountType, setAccountType] = useState('SAVINGS');
  const [userId, setUserId] = useState('');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const fetchAccounts = async (uid) => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get(`/accounts/user/${uid}`);
      setAccounts(res.data);
    } catch {
      setError('Failed to load accounts. Check your User ID.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (uid) {
      fetchAccounts(uid); // eslint-disable-line
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  const handleLoadAccounts = () => {
    if (!userId) {
      setError('Please enter your User ID.');
      return;
    }
    localStorage.setItem('userId', userId);
    fetchAccounts(userId);
  };

  const createAccount = async () => {
    const uid = localStorage.getItem('userId') || userId;
    if (!uid) {
      setError('Please enter your User ID first.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      await API.post('/accounts', {
        accountType,
        userId: parseInt(uid)
      });
      setShowCreateForm(false);
      fetchAccounts(uid);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create account.');
    } finally {
      setCreating(false);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  if (loading) return (
    <div style={{
      display: 'flex', justifyContent: 'center',
      alignItems: 'center', height: '80vh'
    }}>
      <div style={{ fontSize: '18px', color: '#1e3a5f' }}>
        ⏳ Loading your accounts...
      </div>
    </div>
  );

  return (
    <div style={{ padding: '32px', maxWidth: '1100px', margin: '0 auto' }}>

      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)',
        borderRadius: '16px', padding: '32px',
        marginBottom: '32px', color: 'white'
      }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
          👋 Welcome back, {username}!
        </h1>
        <p style={{ opacity: 0.85, marginBottom: '24px' }}>
          Here is your financial overview
        </p>
        <div style={{ display: 'flex', gap: '32px' }}>
          <div>
            <p style={{ opacity: 0.75, fontSize: '14px' }}>Total Balance</p>
            <p style={{ fontSize: '36px', fontWeight: 'bold' }}>
              ₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p style={{ opacity: 0.75, fontSize: '14px' }}>Total Accounts</p>
            <p style={{ fontSize: '36px', fontWeight: 'bold' }}>
              {accounts.length}
            </p>
          </div>
        </div>
      </div>

      {/* User ID Input if not set */}
      {!localStorage.getItem('userId') && (
        <div style={{
          background: '#fff3cd', borderRadius: '12px', padding: '20px',
          marginBottom: '24px', border: '1px solid #ffc107'
        }}>
          <p style={{ fontWeight: 'bold', marginBottom: '8px', color: '#856404' }}>
            ⚠️ Enter your User ID to load accounts
          </p>
          <p style={{ fontSize: '13px', color: '#856404', marginBottom: '12px' }}>
            Check in MySQL: SELECT id FROM users WHERE username = '{username}';
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="number"
              placeholder="Enter User ID (e.g. 2)"
              value={userId}
              onChange={e => setUserId(e.target.value)}
              style={{
                padding: '10px', border: '2px solid #e5e7eb',
                borderRadius: '8px', fontSize: '15px', flex: 1
              }}
            />
            <button
              onClick={handleLoadAccounts}
              style={{
                background: '#1e3a5f', color: 'white', border: 'none',
                padding: '10px 20px', borderRadius: '8px',
                cursor: 'pointer', fontWeight: 'bold'
              }}
            >
              Load Accounts
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background: '#fee2e2', color: '#dc2626', padding: '12px',
          borderRadius: '8px', marginBottom: '16px'
        }}>
          ❌ {error}
        </div>
      )}

      {/* Quick Actions */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px', marginBottom: '32px'
      }}>
        {[
          { label: '💳 Transactions', desc: 'Deposit & Withdraw', path: '/transactions', color: '#10b981' },
          { label: '🔄 Transfer', desc: 'Send money', path: '/transfer', color: '#3b82f6' },
          { label: '👤 Profile', desc: 'View profile', path: '/profile', color: '#8b5cf6' },
        ].map(({ label, desc, path, color }) => (
          <div
            key={path}
            onClick={() => navigate(path)}
            style={{
              background: 'white', borderRadius: '12px', padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer',
              borderLeft: `4px solid ${color}`, transition: 'transform 0.2s'
            }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e3a5f' }}>
              {label}
            </p>
            <p style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>
              {desc}
            </p>
          </div>
        ))}
      </div>

      {/* Accounts Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '16px'
      }}>
        <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e3a5f' }}>
          My Accounts
        </h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          style={{
            background: 'linear-gradient(135deg, #1e3a5f, #2d6a9f)',
            color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
          }}
        >
          + New Account
        </button>
      </div>

      {/* Create Account Form */}
      {showCreateForm && (
        <div style={{
          background: 'white', borderRadius: '12px', padding: '24px',
          marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <h3 style={{ marginBottom: '16px', color: '#1e3a5f', fontWeight: 'bold' }}>
            Create New Account
          </h3>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              value={accountType}
              onChange={e => setAccountType(e.target.value)}
              style={{
                padding: '10px', border: '2px solid #e5e7eb',
                borderRadius: '8px', fontSize: '15px', flex: 1
              }}
            >
              <option value="SAVINGS">SAVINGS</option>
              <option value="CHECKING">CHECKING</option>
              <option value="CURRENT">CURRENT</option>
            </select>
            <button
              onClick={createAccount}
              disabled={creating}
              style={{
                background: '#10b981', color: 'white', border: 'none',
                padding: '10px 24px', borderRadius: '8px',
                cursor: creating ? 'not-allowed' : 'pointer', fontWeight: 'bold'
              }}
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              style={{
                background: '#ef4444', color: 'white', border: 'none',
                padding: '10px 24px', borderRadius: '8px', cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Account Cards */}
      {accounts.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '12px', padding: '48px',
          textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <p style={{ fontSize: '48px', marginBottom: '16px' }}>🏦</p>
          <p style={{ fontSize: '18px', color: '#666' }}>
            No accounts yet. Create your first account!
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px'
        }}>
          {accounts.map(account => (
            <div key={account.id} style={{
              background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)',
              borderRadius: '16px', padding: '28px', color: 'white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                marginBottom: '24px'
              }}>
                <span style={{ fontSize: '14px', opacity: 0.8 }}>
                  {account.accountType} ACCOUNT
                </span>
                <span style={{ fontSize: '24px' }}>💳</span>
              </div>
              <p style={{ fontSize: '13px', opacity: 0.75, marginBottom: '4px' }}>
                Account Number
              </p>
              <p style={{
                fontSize: '18px', fontWeight: 'bold',
                letterSpacing: '2px', marginBottom: '24px'
              }}>
                {account.accountNumber}
              </p>
              <p style={{ fontSize: '13px', opacity: 0.75, marginBottom: '4px' }}>
                Balance
              </p>
              <p style={{ fontSize: '32px', fontWeight: 'bold' }}>
                ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p style={{ marginTop: '16px', fontSize: '13px', opacity: 0.75 }}>
                {account.ownerName} • {account.active ? '✅ Active' : '❌ Inactive'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;