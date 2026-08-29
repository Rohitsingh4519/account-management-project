import { useState, useEffect } from 'react';
import API from '../api/axios';

function Transactions() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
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
        setSelectedAccount(res.data[0].accountNumber);
        fetchHistory(res.data[0].accountNumber); // eslint-disable-line
      }
    } catch {
      setError('Failed to load accounts.');
    }
  };

  const fetchHistory = async (accountNumber) => {
    setHistoryLoading(true);
    try {
      const res = await API.get(`/transactions/history/${accountNumber}`);
      setHistory(res.data);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleAccountChange = (e) => {
    setSelectedAccount(e.target.value);
    fetchHistory(e.target.value); // eslint-disable-line
    setSuccess('');
    setError('');
  };

  const handleTransaction = async (type) => {
    if (!selectedAccount || !amount) {
      setError('Please select account and enter amount.');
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
      const endpoint = type === 'DEPOSIT'
        ? '/transactions/deposit'
        : '/transactions/withdraw';
      await API.post(endpoint, {
        accountNumber: selectedAccount,
        amount: parseFloat(amount),
        description: description || (type === 'DEPOSIT' ? 'Deposit' : 'Withdrawal')
      });
      setSuccess(`${type === 'DEPOSIT' ? 'Deposit' : 'Withdrawal'} of ₹${amount} successful!`);
      setAmount('');
      setDescription('');
      fetchHistory(selectedAccount); // eslint-disable-line
      const uid = localStorage.getItem('userId');
      if (uid) fetchAccounts(uid); // eslint-disable-line
    } catch (err) {
      setError(err.response?.data?.error || 'Transaction failed.');
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type) => {
    if (type === 'DEPOSIT') return '#10b981';
    if (type === 'WITHDRAWAL') return '#ef4444';
    return '#3b82f6';
  };

  const getTypeIcon = (type) => {
    if (type === 'DEPOSIT') return '⬆️';
    if (type === 'WITHDRAWAL') return '⬇️';
    return '🔄';
  };

  const selectedAccountData = accounts.find(a => a.accountNumber === selectedAccount);

  return (
    <div style={{ padding: '32px', maxWidth: '1100px', margin: '0 auto' }}>

      {/* Header */}
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '8px' }}>
        💳 Transactions
      </h1>
      <p style={{ color: '#666', marginBottom: '32px' }}>
        Deposit or withdraw from your accounts
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Left — Transaction Form */}
        <div>

          {/* Account Selector */}
          <div style={{
            background: 'white', borderRadius: '12px', padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '16px' }}>
              Select Account
            </h2>
            <select
              value={selectedAccount}
              onChange={handleAccountChange}
              style={{
                width: '100%', padding: '12px', border: '2px solid #e5e7eb',
                borderRadius: '8px', fontSize: '15px', marginBottom: '16px'
              }}
            >
              {accounts.map(acc => (
                <option key={acc.accountNumber} value={acc.accountNumber}>
                  {acc.accountNumber} — {acc.accountType}
                </option>
              ))}
            </select>

            {/* Balance Display */}
            {selectedAccountData && (
              <div style={{
                background: 'linear-gradient(135deg, #1e3a5f, #2d6a9f)',
                borderRadius: '10px', padding: '16px', color: 'white'
              }}>
                <p style={{ opacity: 0.8, fontSize: '13px' }}>Current Balance</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold' }}>
                  ₹{selectedAccountData.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
                <p style={{ opacity: 0.75, fontSize: '12px', marginTop: '4px' }}>
                  {selectedAccountData.ownerName}
                </p>
              </div>
            )}
          </div>

          {/* Transaction Form */}
          <div style={{
            background: 'white', borderRadius: '12px', padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '16px' }}>
              Make a Transaction
            </h2>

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

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                Amount (₹)
              </label>
              <input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                min="1"
                style={{
                  width: '100%', padding: '12px', border: '2px solid #e5e7eb',
                  borderRadius: '8px', fontSize: '15px'
                }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                Description (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Salary, ATM Withdrawal"
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{
                  width: '100%', padding: '12px', border: '2px solid #e5e7eb',
                  borderRadius: '8px', fontSize: '15px'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={() => handleTransaction('DEPOSIT')}
                disabled={loading}
                style={{
                  padding: '14px', background: loading ? '#6ee7b7' : '#10b981',
                  color: 'white', border: 'none', borderRadius: '8px',
                  fontSize: '16px', fontWeight: 'bold',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? '...' : '⬆️ Deposit'}
              </button>
              <button
                onClick={() => handleTransaction('WITHDRAWAL')}
                disabled={loading}
                style={{
                  padding: '14px', background: loading ? '#fca5a5' : '#ef4444',
                  color: 'white', border: 'none', borderRadius: '8px',
                  fontSize: '16px', fontWeight: 'bold',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? '...' : '⬇️ Withdraw'}
              </button>
            </div>
          </div>
        </div>

        {/* Right — Transaction History */}
        <div style={{
          background: 'white', borderRadius: '12px', padding: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          maxHeight: '600px', overflowY: 'auto'
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '16px' }}>
            📋 Transaction History
          </h2>

          {historyLoading ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '32px' }}>
              ⏳ Loading history...
            </p>
          ) : history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px' }}>
              <p style={{ fontSize: '32px', marginBottom: '8px' }}>📭</p>
              <p style={{ color: '#666' }}>No transactions yet</p>
            </div>
          ) : (
            history.map(tx => (
              <div key={tx.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px', borderRadius: '10px', marginBottom: '10px',
                background: '#f9fafb', borderLeft: `4px solid ${getTypeColor(tx.transactionType)}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '24px' }}>{getTypeIcon(tx.transactionType)}</span>
                  <div>
                    <p style={{ fontWeight: '600', color: '#1e3a5f', fontSize: '14px' }}>
                      {tx.transactionType}
                    </p>
                    <p style={{ color: '#666', fontSize: '12px' }}>
                      {tx.description || 'No description'}
                    </p>
                    <p style={{ color: '#999', fontSize: '11px' }}>
                      {new Date(tx.transactionDate).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{
                    fontWeight: 'bold', fontSize: '16px',
                    color: getTypeColor(tx.transactionType)
                  }}>
                    {tx.transactionType === 'DEPOSIT' ? '+' : '-'}
                    ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                  <p style={{
                    fontSize: '11px', fontWeight: '600',
                    color: tx.status === 'SUCCESS' ? '#10b981' : '#ef4444'
                  }}>
                    {tx.status}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Transactions;