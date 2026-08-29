import { useState, useEffect } from 'react';
import API from '../api/axios';

function Profile() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const username = localStorage.getItem('username');
  const userId = localStorage.getItem('userId');

  const fetchAccounts = async (uid) => {
    try {
      const res = await API.get(`/accounts/user/${uid}`);
      setAccounts(res.data);
    } catch {
      setError('Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchAccounts(userId); // eslint-disable-line
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalDeposits = accounts.length;

  if (loading) return (
    <div style={{
      display: 'flex', justifyContent: 'center',
      alignItems: 'center', height: '80vh'
    }}>
      <div style={{ fontSize: '18px', color: '#1e3a5f' }}>
        ⏳ Loading profile...
      </div>
    </div>
  );

  return (
    <div style={{ padding: '32px', maxWidth: '900px', margin: '0 auto' }}>

      {/* Header */}
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '8px' }}>
        👤 Profile
      </h1>
      <p style={{ color: '#666', marginBottom: '32px' }}>
        Your account information and summary
      </p>

      {error && (
        <div style={{
          background: '#fee2e2', color: '#dc2626', padding: '12px',
          borderRadius: '8px', marginBottom: '16px'
        }}>❌ {error}</div>
      )}

      {/* Profile Card */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)',
        borderRadius: '16px', padding: '32px', marginBottom: '24px',
        color: 'white', display: 'flex', alignItems: 'center', gap: '24px'
      }}>
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '36px', flexShrink: 0
        }}>
          👤
        </div>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' }}>
            {accounts.length > 0 ? accounts[0].ownerName : username}
          </h2>
          <p style={{ opacity: 0.85, marginBottom: '4px' }}>@{username}</p>
          <p style={{ opacity: 0.75, fontSize: '13px' }}>
            User ID: {userId} • {accounts.length} Account(s)
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px', marginBottom: '24px'
      }}>
        {[
          {
            label: 'Total Balance',
            value: `₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            icon: '💰', color: '#10b981'
          },
          {
            label: 'Total Accounts',
            value: totalDeposits,
            icon: '🏦', color: '#3b82f6'
          },
          {
            label: 'Account Status',
            value: 'Active',
            icon: '✅', color: '#8b5cf6'
          },
        ].map(({ label, value, icon, color }) => (
          <div key={label} style={{
            background: 'white', borderRadius: '12px', padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            borderTop: `4px solid ${color}`
          }}>
            <p style={{ fontSize: '32px', marginBottom: '8px' }}>{icon}</p>
            <p style={{ fontSize: '22px', fontWeight: 'bold', color: '#1e3a5f' }}>
              {value}
            </p>
            <p style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* Accounts List */}
      <div style={{
        background: 'white', borderRadius: '16px', padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '20px' }}>
          🏦 My Accounts
        </h2>

        {accounts.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', padding: '24px' }}>
            No accounts found.
          </p>
        ) : (
          accounts.map(account => (
            <div key={account.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '16px', borderRadius: '10px', marginBottom: '12px',
              background: '#f9fafb', border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '10px',
                  background: 'linear-gradient(135deg, #1e3a5f, #2d6a9f)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px'
                }}>
                  💳
                </div>
                <div>
                  <p style={{ fontWeight: 'bold', color: '#1e3a5f', marginBottom: '2px' }}>
                    {account.accountType} Account
                  </p>
                  <p style={{ color: '#666', fontSize: '13px' }}>
                    {account.accountNumber}
                  </p>
                  <p style={{ color: '#999', fontSize: '12px' }}>
                    Created: {new Date(account.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: 'bold', fontSize: '18px', color: '#1e3a5f' }}>
                  ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
                <p style={{
                  fontSize: '12px', fontWeight: '600',
                  color: account.active ? '#10b981' : '#ef4444'
                }}>
                  {account.active ? '✅ Active' : '❌ Inactive'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Account Info */}
      <div style={{
        background: 'white', borderRadius: '16px', padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '20px' }}>
          ℹ️ Account Information
        </h2>
        {[
          { label: 'Username', value: username },
          { label: 'User ID', value: userId },
          { label: 'Total Accounts', value: accounts.length },
          { label: 'Total Balance', value: `₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` },
          { label: 'Account Status', value: 'Active ✅' },
        ].map(({ label, value }) => (
          <div key={label} style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '14px 0', borderBottom: '1px solid #f3f4f6'
          }}>
            <span style={{ color: '#666', fontSize: '15px' }}>{label}</span>
            <span style={{ fontWeight: '600', color: '#1e3a5f', fontSize: '15px' }}>
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Profile;