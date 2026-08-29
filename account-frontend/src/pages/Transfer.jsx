import { useState, useEffect } from 'react';
import API from '../api/axios';

function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [fromAccount, setFromAccount] = useState('');
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (uid) {
      fetchAccounts(uid); // eslint-disable-line
    }
  }, []); // eslint-disable-line

  const fetchAccounts = async (uid) => {
    try {
      const res = await API.get(`/accounts/user/${uid}`);
      setAccounts(res.data);
      if (res.data.length > 0) {
        setFromAccount(res.data[0].accountNumber);
      }
    } catch {
      setError('Failed to load accounts.');
    }
  };

  const handleTransfer = async () => {
    if (!fromAccount || !toAccount || !amount) {
      setError('Please fill all required fields.');
      return;
    }
    if (fromAccount === toAccount) {
      setError('Source and destination accounts cannot be the same.');
      return;
    }
    if (parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await API.post(`/transactions/transfer/${fromAccount}`, {
        accountNumber: toAccount,
        amount: parseFloat(amount),
        description: description || 'Transfer'
      });
      setSuccess(`₹${amount} transferred successfully to ${toAccount}!`);
      setAmount('');
      setToAccount('');
      setDescription('');
      const uid = localStorage.getItem('userId');
      if (uid) fetchAccounts(uid); // eslint-disable-line
    } catch (err) {
      setError(err.response?.data?.error || 'Transfer failed.');
    } finally {
      setLoading(false);
    }
  };

  const fromAccountData = accounts.find(a => a.accountNumber === fromAccount);

  return (
    <div style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>

      {/* Header */}
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '8px' }}>
        🔄 Transfer Money
      </h1>
      <p style={{ color: '#666', marginBottom: '32px' }}>
        Transfer funds between accounts
      </p>

      {/* Transfer Card */}
      <div style={{
        background: 'white', borderRadius: '16px', padding: '32px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
      }}>

        {error && (
          <div style={{
            background: '#fee2e2', color: '#dc2626', padding: '12px',
            borderRadius: '8px', marginBottom: '20px', fontSize: '14px'
          }}>❌ {error}</div>
        )}
        {success && (
          <div style={{
            background: '#d1fae5', color: '#065f46', padding: '12px',
            borderRadius: '8px', marginBottom: '20px', fontSize: '14px'
          }}>✅ {success}</div>
        )}

        {/* From Account */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block', marginBottom: '8px',
            fontWeight: '600', color: '#374151', fontSize: '15px'
          }}>
            From Account
          </label>
          <select
            value={fromAccount}
            onChange={e => setFromAccount(e.target.value)}
            style={{
              width: '100%', padding: '12px', border: '2px solid #e5e7eb',
              borderRadius: '8px', fontSize: '15px'
            }}
          >
            {accounts.map(acc => (
              <option key={acc.accountNumber} value={acc.accountNumber}>
                {acc.accountNumber} — {acc.accountType} —
                ₹{acc.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </option>
            ))}
          </select>

          {/* From Balance */}
          {fromAccountData && (
            <div style={{
              background: 'linear-gradient(135deg, #1e3a5f, #2d6a9f)',
              borderRadius: '10px', padding: '16px', marginTop: '12px', color: 'white',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div>
                <p style={{ opacity: 0.8, fontSize: '13px' }}>Available Balance</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                  ₹{fromAccountData.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <span style={{ fontSize: '32px' }}>💳</span>
            </div>
          )}
        </div>

        {/* Arrow */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <span style={{ fontSize: '32px' }}>⬇️</span>
        </div>

        {/* To Account */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block', marginBottom: '8px',
            fontWeight: '600', color: '#374151', fontSize: '15px'
          }}>
            To Account Number
          </label>
          <input
            type="text"
            placeholder="Enter destination account number"
            value={toAccount}
            onChange={e => setToAccount(e.target.value)}
            style={{
              width: '100%', padding: '12px', border: '2px solid #e5e7eb',
              borderRadius: '8px', fontSize: '15px'
            }}
          />
        </div>

        {/* Amount */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block', marginBottom: '8px',
            fontWeight: '600', color: '#374151', fontSize: '15px'
          }}>
            Amount (₹)
          </label>
          <input
            type="number"
            placeholder="Enter amount to transfer"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min="1"
            style={{
              width: '100%', padding: '12px', border: '2px solid #e5e7eb',
              borderRadius: '8px', fontSize: '15px'
            }}
          />
        </div>

        {/* Description */}
        <div style={{ marginBottom: '28px' }}>
          <label style={{
            display: 'block', marginBottom: '8px',
            fontWeight: '600', color: '#374151', fontSize: '15px'
          }}>
            Description (optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Rent payment, Friend transfer"
            value={description}
            onChange={e => setDescription(e.target.value)}
            style={{
              width: '100%', padding: '12px', border: '2px solid #e5e7eb',
              borderRadius: '8px', fontSize: '15px'
            }}
          />
        </div>

        {/* Transfer Button */}
        <button
          onClick={handleTransfer}
          disabled={loading}
          style={{
            width: '100%', padding: '16px',
            background: loading
              ? '#93c5fd'
              : 'linear-gradient(135deg, #1e3a5f, #2d6a9f)',
            color: 'white', border: 'none', borderRadius: '10px',
            fontSize: '18px', fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? '⏳ Processing...' : '🔄 Transfer Now'}
        </button>
      </div>

      {/* Info Box */}
      <div style={{
        background: '#eff6ff', borderRadius: '12px', padding: '20px',
        marginTop: '24px', border: '1px solid #bfdbfe'
      }}>
        <p style={{ fontWeight: 'bold', color: '#1e40af', marginBottom: '8px' }}>
          ℹ️ Transfer Information
        </p>
        <p style={{ color: '#1e40af', fontSize: '14px' }}>
          • Transfers are instant and cannot be reversed
        </p>
        <p style={{ color: '#1e40af', fontSize: '14px' }}>
          • Make sure the destination account number is correct
        </p>
        <p style={{ color: '#1e40af', fontSize: '14px' }}>
          • Minimum transfer amount is ₹1
        </p>
      </div>
    </div>
  );
}

export default Transfer;