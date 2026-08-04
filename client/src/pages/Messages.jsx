import { useState, useEffect } from 'react'
import API from '../api/axios'
import { useSocket } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'

function Messages() {
  const { user } = useAuth()
  const { socket } = useSocket()
  const [contacts, setContacts] = useState([])
  const [messages, setMessages] = useState([])
  const [selectedContact, setSelectedContact] = useState(null)
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [selectedMessageId, setSelectedMessageId] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [contactsRes, messagesRes] = await Promise.all([
        API.get('/messages/contacts'),
        API.get('/messages')
      ])
      setContacts(contactsRes.data)
      setMessages(messagesRes.data)
      if (contactsRes.data.length > 0) setSelectedContact(contactsRes.data[0])
    } catch (err) {
      console.error('Failed to load messages', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  if (!socket) {
       return
  }


  function handleIncoming(msg) {

    setMessages(prev => [...prev, msg])
  }

    function handleEdited(msg) {
      setMessages(prev => prev.map(m => m._id === msg._id ? msg : m))
    }

    function handleDeleted(id) {
      setMessages(prev => prev.map(m => m._id === id ? { ...m, deleted: true, text: '' } : m))
    }

    socket.on('message', handleIncoming)
    socket.on('messageEdited', handleEdited)
    socket.on('messageDeleted', handleDeleted)

    return () => {
      socket.off('message', handleIncoming)
      socket.off('messageEdited', handleEdited)
      socket.off('messageDeleted', handleDeleted)
    }
  }, [socket])

  async function sendMessage() {
    if (!newMessage.trim() || !selectedContact || sending) return
    setSending(true)
    try {
      const response = await API.post('/messages', {
        recipientId: selectedContact._id,
        text: newMessage.trim()
      })
      setMessages(prev => [...prev, response.data])
      setNewMessage('')
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send message.')
    } finally {
      setSending(false)
    }
  }

  function startEdit(msg) {
    setEditingId(msg._id)
    setEditText(msg.text)
  }

  async function saveEdit() {
    if (!editText.trim()) return
    try {
      const response = await API.put(`/messages/${editingId}`, { text: editText.trim() })
      setMessages(prev => prev.map(m => m._id === editingId ? response.data : m))
      setEditingId(null)
      setEditText('')
    } catch (err) {
      alert('Failed to edit message.')
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this message?')) return
    try {
      await API.delete(`/messages/${id}`)
      setMessages(prev => prev.map(m => m._id === id ? { ...m, deleted: true, text: '' } : m))
    } catch (err) {
      alert('Failed to delete message.')
    }
  }
  const conversation = messages.filter(m => {
  const senderId = m.sender?._id?.toString()
  const recipientId = m.recipient?._id?.toString()
  const myId = user?.id?.toString()
  const contactId = selectedContact?._id?.toString()
  return (senderId === myId && recipientId === contactId) ||
         (senderId === contactId && recipientId === myId)
})

  if (loading) return <div style={{ color: '#888' }}>Loading messages...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>Messages</h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        Communicate directly with your project team.
      </p>

      <div style={{ display: 'flex', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden', height: '520px' }}>

        <div style={{ width: '240px', borderRight: '1px solid #e5e7eb', overflowY: 'auto' }}>
          <div style={{ padding: '16px', fontWeight: '600', fontSize: '14px', borderBottom: '1px solid #f3f4f6' }}>Contacts</div>
          {contacts.length === 0 && (
            <div style={{ padding: '20px', color: '#aaa', fontSize: '13px' }}>No contacts yet.</div>
          )}
          {contacts.map(c => (
            <div key={c._id} onClick={() => setSelectedContact(c)} style={{
              padding: '14px 16px', cursor: 'pointer',
              backgroundColor: selectedContact?._id === c._id ? '#f5f7ff' : 'transparent',
              borderLeft: selectedContact?._id === c._id ? '3px solid #2d5be3' : '3px solid transparent'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#2d5be3', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '600' }}>
                  {c.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '500' }}>{c.name}</div>
                  <div style={{ fontSize: '11px', color: '#888' }}>{c.role === 'client' ? c.company : c.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {selectedContact ? (
            <>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', fontWeight: '500', fontSize: '14px' }}>
                {selectedContact.name}
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
               {conversation.map((msg) => {
  const isMine = msg.sender?._id?.toString() === user?.id?.toString()
  const isEditing = editingId === msg._id
  const isSelected = selectedMessageId === msg._id

  return (
    <MessageRow
      key={msg._id}
      msg={msg}
      isMine={isMine}
      isEditing={isEditing}
      isSelected={isSelected}
      onSelect={() => setSelectedMessageId(isSelected ? null : msg._id)}
      editText={editText}
      setEditText={setEditText}
      onStartEdit={() => { startEdit(msg); setSelectedMessageId(null) }}
      onSaveEdit={() => { saveEdit(); setSelectedMessageId(null) }}
      onCancelEdit={() => setEditingId(null)}
      onDelete={() => { handleDelete(msg._id); setSelectedMessageId(null) }}
      initials={selectedContact.name.substring(0, 2).toUpperCase()}
    />
  )
})}
                {conversation.length === 0 && (
                  <div style={{ textAlign: 'center', color: '#aaa', fontSize: '13px', marginTop: '40px' }}>
                    No messages yet. Say hello!
                  </div>
                )}
              </div>

              <div style={{ padding: '16px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..."
                  style={{ flex: 1, padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
                />
                <button onClick={sendMessage} disabled={sending} style={{ padding: '10px 18px', backgroundColor: sending ? '#93aef0' : '#2d5be3', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: sending ? 'not-allowed' : 'pointer', fontWeight: '500' }}>
                  {sending ? '...' : 'Send'}
                </button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '14px' }}>
              No one to message yet
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function MessageRow({ msg, isMine, isEditing, editText, setEditText, onStartEdit, onSaveEdit, onCancelEdit, onDelete, initials, isSelected, onSelect }) {
  if (msg.deleted) {
    return (
      <div style={{ display: 'flex', flexDirection: isMine ? 'row-reverse' : 'row', gap: '8px', alignItems: 'flex-end', marginBottom: '6px' }}>
        <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#e5e7eb', flexShrink: 0 }} />
        <div style={{ maxWidth: '70%', padding: '10px 14px', borderRadius: '12px', backgroundColor: '#f3f4f6', color: '#aaa', fontSize: '13px', fontStyle: 'italic' }}>
          This message was deleted
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start', marginBottom: '6px' }}>

      {isSelected && isMine && !isEditing && (
        <div style={{ display: 'flex', gap: '6px', marginBottom: '4px' }}>
          <button onClick={onStartEdit} style={actionBtnStyle}>✏️ Edit</button>
          <button onClick={onDelete} style={actionBtnStyle}>🗑️ Delete</button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: isMine ? 'row-reverse' : 'row', gap: '8px', alignItems: 'flex-end' }}>
        <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: isMine ? '#e5e7eb' : '#2d5be3', color: isMine ? '#555' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '600', flexShrink: 0 }}>
          {isMine ? 'Me' : initials}
        </div>

        {isEditing ? (
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              type="text"
              value={editText}
              onChange={e => setEditText(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && onSaveEdit()}
              autoFocus
              style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #2d5be3', fontSize: '13px', outline: 'none' }}
            />
            <button onClick={onSaveEdit} style={{ padding: '6px 10px', fontSize: '11px', border: 'none', borderRadius: '6px', backgroundColor: '#16a34a', color: 'white', cursor: 'pointer' }}>✓</button>
            <button onClick={onCancelEdit} style={{ padding: '6px 10px', fontSize: '11px', border: '1px solid #e5e7eb', borderRadius: '6px', backgroundColor: 'white', cursor: 'pointer' }}>✕</button>
          </div>
        ) : (
          <div
            onClick={isMine ? onSelect : undefined}
            style={{
              padding: '10px 14px',
              borderRadius: isMine ? '12px 2px 12px 12px' : '2px 12px 12px 12px',
              backgroundColor: isMine ? (isSelected ? '#1e4fc4' : '#2d5be3') : '#f3f4f6',
              color: isMine ? 'white' : '#333',
              fontSize: '13px',
              lineHeight: '1.5',
              cursor: isMine ? 'pointer' : 'default',
              border: isSelected ? '2px solid #1a3cad' : 'none'
            }}
          >
            {msg.text}
            {msg.edited && (
              <span style={{ fontSize: '10px', opacity: 0.7, marginLeft: '6px' }}>(edited)</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const actionBtnStyle = {
  padding: '5px 10px',
  fontSize: '11px',
  border: '1px solid #e5e7eb',
  borderRadius: '6px',
  backgroundColor: 'white',
  cursor: 'pointer',
  fontWeight: '500'
}

export default Messages