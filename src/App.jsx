import { useState } from 'react'

const API_KEY = 'AQ.Ab8RN6LTwEuZdXvbkqe3a4eVxKdypmFET6VPDBOhikHCyIEDcw'
const MODEL = 'gemini-3.5-flash'

export default function App() {
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState([
    { role: 'bot', text: `Sẵn sàng! Đang cấu hình model: ${MODEL}` }
  ])
  const [loading, setLoading] = useState(false)

  async function handleSend(e) {
    e.preventDefault()
    const clean = prompt.trim()
    if (!clean || loading) return

    setMessages((prev) => [...prev, { role: 'user', text: clean }])
    setPrompt('')
    setLoading(true)

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: clean }] }]
          })
        }
      )
      const data = await res.json()

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: 'bot', text: `Lỗi API (${res.status}): ${JSON.stringify(data)}` }
        ])
      } else {
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          JSON.stringify(data)
        setMessages((prev) => [...prev, { role: 'bot', text: reply }])
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: `Lỗi kết nối: ${err.message}` }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#09090b',
      color: '#f4f4f5',
      fontFamily: 'system-ui, sans-serif',
      display: 'flex',
      justifyContent: 'center',
      padding: '16px'
    }}>
      <div style={{ width: '100%', maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h2 style={{ margin: 0, color: '#ef4444' }}>Gemini 3.5 Flash — Vercel</h2>

        <div style={{
          flex: 1,
          minHeight: '360px',
          maxHeight: '65vh',
          overflowY: 'auto',
          background: '#111114',
          border: '1px solid #27272a',
          borderRadius: '10px',
          padding: '14px',
          whiteSpace: 'pre-wrap'
        }}>
          {messages.map((m, idx) => (
            <div key={idx} style={{ marginBottom: '12px' }}>
              <strong style={{ color: m.role === 'user' ? '#38bdf8' : '#f87171' }}>
                {m.role === 'user' ? 'Bạn: ' : 'Gemini: '}
              </strong>
              <span>{m.text}</span>
            </div>
          ))}
          {loading && <div style={{ color: '#a1a1aa' }}>Đang phản hồi...</div>}
        </div>

        <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Nhập tin nhắn..."
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #27272a',
              background: '#18181b',
              color: '#fff'
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: 'none',
              background: '#dc2626',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Gửi
          </button>
        </form>
      </div>
    </div>
  )
}
