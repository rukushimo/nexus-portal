import { useState, useEffect } from 'react'
import API from '../api/axios'

function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [payingInvoice, setPayingInvoice] = useState(null)
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [processing, setProcessing] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    API.get('/invoices')
      .then(r => setInvoices(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const total = invoices.reduce((sum, inv) => sum + inv.amount, 0)
  const paid = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.amount, 0)
  const outstanding = invoices.filter(i => i.status === 'Due').reduce((sum, i) => sum + i.amount, 0)

  function formatCardNumber(value) {
    const digits = value.replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(.{4})/g, '$1 ').trim()
  }

  function formatExpiry(value) {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    if (digits.length >= 2) return digits.slice(0, 2) + '/' + digits.slice(2)
    return digits
  }

  function openPayment(invoice) {
    setPayingInvoice(invoice)
    setCardNumber('')
    setCardName('')
    setExpiry('')
    setCvv('')
    setError('')
    setPaymentSuccess(null)
  }

  function closePayment() {
    setPayingInvoice(null)
    setProcessing(false)
    setError('')
  }

  async function confirmPayment() {
    if (!cardNumber || !cardName || !expiry || !cvv) {
      setError('Please fill in all payment details.')
      return
    }
    if (cardNumber.replace(/\s/g, '').length < 16) {
      setError('Please enter a valid 16-digit card number.')
      return
    }
    if (expiry.length < 5) {
      setError('Please enter a valid expiry date (MM/YY).')
      return
    }
    if (cvv.length < 3) {
      setError('Please enter a valid 3-digit CVV.')
      return
    }

    setProcessing(true)
    setError('')

    await new Promise(resolve => setTimeout(resolve, 2000))

    try {
      await API.put(`/invoices/${payingInvoice._id}`, { status: 'Paid' })
      setInvoices(invoices.map(inv =>
        inv._id === payingInvoice._id ? { ...inv, status: 'Paid' } : inv
      ))
      setPaymentSuccess(payingInvoice)
      setPayingInvoice(null)
    } catch (err) {
      setError('Payment failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <div style={{ color: '#888' }}>Loading invoices...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>Invoices</h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        View and pay your invoices.
      </p>

      {paymentSuccess && (
        <div style={{
          backgroundColor: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: '10px',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '24px' }}>✅</span>
          <div>
            <div style={{ fontWeight: '600', color: '#16a34a', fontSize: '14px' }}>
              Payment successful!
            </div>
            <div style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>
              {paymentSuccess.invoiceNumber} — ${paymentSuccess.amount.toLocaleString()} paid successfully.
            </div>
          </div>
          <button
            onClick={() => setPaymentSuccess(null)}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: '18px' }}
          >
            ✕
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <SummaryCard title="Total Billed" value={`$${total.toLocaleString()}`} />
        <SummaryCard title="Paid" value={`$${paid.toLocaleString()}`} color="#16a34a" />
        <SummaryCard title="Outstanding" value={`$${outstanding.toLocaleString()}`} color="#d97706" />
      </div>

      <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <th style={th}>Invoice</th>
              <th style={th}>Description</th>
              <th style={th}>Due Date</th>
              <th style={th}>Amount</th>
              <th style={th}>Status</th>
              <th style={th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(inv => {
              const colors = {
                Paid: { bg: '#f0fdf4', text: '#16a34a' },
                Due: { bg: '#fef3e2', text: '#d97706' },
                Upcoming: { bg: '#f3f4f6', text: '#6b7280' }
              }[inv.status]

              return (
                <tr key={inv._id}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={td}>
                    <span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#888' }}>
                      {inv.invoiceNumber}
                    </span>
                  </td>
                  <td style={td}>{inv.description}</td>
                  <td style={{ ...td, color: '#888' }}>{inv.dueDate}</td>
                  <td style={td}>
                    <span style={{ fontWeight: '600' }}>${inv.amount.toLocaleString()}</span>
                  </td>
                  <td style={td}>
                    <span style={{
                      fontSize: '12px', padding: '3px 10px', borderRadius: '20px',
                      fontWeight: '500', backgroundColor: colors.bg, color: colors.text
                    }}>
                      {inv.status}
                    </span>
                  </td>
                  <td style={td}>
                    {inv.status === 'Due' && (
                      <button
                        onClick={() => openPayment(inv)}
                        style={{
                          padding: '6px 14px', fontSize: '12px', border: 'none',
                          borderRadius: '6px', backgroundColor: '#2d5be3',
                          color: 'white', cursor: 'pointer', fontWeight: '500'
                        }}
                      >
                        Pay Now
                      </button>
                    )}
                    {inv.status === 'Paid' && (
                      <span style={{ fontSize: '12px', color: '#16a34a' }}>✓ Paid</span>
                    )}
                    {inv.status === 'Upcoming' && (
                      <span style={{ fontSize: '12px', color: '#aaa' }}>Not due yet</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {invoices.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px', color: '#aaa', fontSize: '14px' }}>
            No invoices yet.
          </div>
        )}
      </div>

      {payingInvoice && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white', borderRadius: '16px',
            padding: '32px', width: '100%', maxWidth: '420px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '18px' }}>Complete Payment</div>
                <div style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>
                  {payingInvoice.invoiceNumber} — ${payingInvoice.amount.toLocaleString()}
                </div>
              </div>
              <button onClick={closePayment} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#aaa' }}>✕</button>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #2d5be3, #1a3cad)',
              borderRadius: '12px', padding: '20px', marginBottom: '24px', color: 'white'
            }}>
              <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '12px', letterSpacing: '1px' }}>
                CARD NUMBER
              </div>
              <div style={{ fontSize: '18px', letterSpacing: '2px', fontFamily: 'monospace', marginBottom: '16px' }}>
                {cardNumber || '•••• •••• •••• ••••'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '10px', opacity: 0.7 }}>CARDHOLDER</div>
                  <div style={{ fontSize: '13px', marginTop: '2px' }}>
                    {cardName || 'YOUR NAME'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', opacity: 0.7 }}>EXPIRES</div>
                  <div style={{ fontSize: '13px', marginTop: '2px' }}>
                    {expiry || 'MM/YY'}
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div style={{
                backgroundColor: '#fdecea', border: '1px solid #fecaca',
                borderRadius: '8px', padding: '10px 12px',
                fontSize: '13px', color: '#e53e3e', marginBottom: '16px'
              }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Card Number</label>
              <input
                type="text"
                value={cardNumber}
                onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Cardholder Name</label>
              <input
                type="text"
                value={cardName}
                onChange={e => setCardName(e.target.value)}
                placeholder="John Doe"
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              <div>
                <label style={labelStyle}>Expiry Date</label>
                <input
                  type="text"
                  value={expiry}
                  onChange={e => setExpiry(formatExpiry(e.target.value))}
                  placeholder="MM/YY"
                  maxLength={5}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>CVV</label>
                <input
                  type="password"
                  value={cvv}
                  onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  placeholder="•••"
                  maxLength={3}
                  style={inputStyle}
                />
              </div>
            </div>

            <button
              onClick={confirmPayment}
              disabled={processing}
              style={{
                width: '100%', padding: '14px',
                backgroundColor: processing ? '#93aef0' : '#2d5be3',
                color: 'white', border: 'none', borderRadius: '10px',
                fontSize: '15px', fontWeight: '600',
                cursor: processing ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {processing ? '⏳ Processing payment...' : `Pay $${payingInvoice.amount.toLocaleString()}`}
            </button>

            <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '11px', color: '#aaa' }}>
              🔒 This is a simulated payment — no real charges will be made
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ title, value, color }) {
  return (
    <div style={{ flex: 1, backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px' }}>
      <div style={{ fontSize: '13px', color: '#888', marginBottom: '8px' }}>{title}</div>
      <div style={{ fontSize: '26px', fontWeight: '600', color: color || '#1a1916' }}>{value}</div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '6px' }
const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }
const th = { textAlign: 'left', padding: '12px 16px', fontSize: '12px', color: '#888', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e5e7eb' }
const td = { padding: '14px 16px', borderBottom: '1px solid #f3f4f6', color: '#333' }

export default Invoices