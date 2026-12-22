import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import PersonaAvatar from '../components/PersonaAvatar'
import { useIsMobile } from '../hooks/useIsMobile'
import { useToast } from '../context/ToastContext'
import { useThemeColors } from '../hooks/useThemeColors'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import ConfirmModal from '../components/ConfirmModal'
import { ArrowDown, ArrowLeft, ArrowUp, RotateCcw } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
  created_at?: string
}

export default function ChatPage() {
  const { personaId } = useParams<{ personaId: string }>()
  const navigate = useNavigate()
  const c = useThemeColors()

  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [personaName, setPersonaName] = useState('')
  const [personaAvatar, setPersonaAvatar] = useState<string | null>(null)
  const [personaSpeechStyle, setPersonaSpeechStyle] = useState<string | null>(null)
  const [personaPersonality, setPersonaPersonality] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isDisconnected, setIsDisconnected] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [isAiTyping, setIsAiTyping] = useState(false)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const [newMsgCount, setNewMsgCount] = useState(0)
  const [reconnectKey, setReconnectKey] = useState(0)

  const isMobile = useIsMobile()
  const { showToast } = useToast()
  const { logout } = useAuth()
  const wsRef = useRef<WebSocket | null>(null)
  const intentionalCloseRef = useRef(false)
  const wasConnectedRef = useRef(false)
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const isComposingRef = useRef(false)
  const isAtBottomRef = useRef(true)

  const handleScroll = useCallback(() => {
    const el = scrollAreaRef.current
    if (!el) return
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    isAtBottomRef.current = distFromBottom < 80
    setShowScrollBtn(distFromBottom > 200)
    if (isAtBottomRef.current) setNewMsgCount(0)
  }, [])

  const scrollToBottom = (force = false) => {
    if (force || isAtBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      setNewMsgCount(0)
    }
  }

  useEffect(() => {
    intentionalCloseRef.current = false
    wasConnectedRef.current = false
    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }

    let expiryTimer: ReturnType<typeof setTimeout> | null = null
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const msUntilExpiry = payload.exp * 1000 - Date.now()
      if (msUntilExpiry > 0) {
        expiryTimer = setTimeout(() => {
          showToast('세션이 만료됐어요. 다시 로그인해주세요.', 'info')
          intentionalCloseRef.current = true
          wsRef.current?.close()
          logout()
        }, msUntilExpiry)
      }
    } catch {

    }

    const ws = new WebSocket(`${import.meta.env.VITE_WS_URL ?? 'ws://localhost:8000/api/v1'}/chat/${personaId}?token=${token}`)
    wsRef.current = ws

    const pingInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send('__ping__')
      }
    }, 25000)

    ws.onopen = () => setIsConnected(true)

    ws.onerror = () => {
      intentionalCloseRef.current = true
      showToast('서버에 연결할 수 없어요. 잠시 후 다시 시도해주세요.', 'error')
      navigate(-1)
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.type === 'pong') {

        return
      }

      if (data.type === 'connected') {
        wasConnectedRef.current = true
        setPersonaName(data.persona_name)
        setPersonaAvatar(data.persona_avatar ?? null)
        setPersonaSpeechStyle(data.persona_speech_style ?? null)
        setPersonaPersonality(data.persona_personality ?? null)
        if (data.history?.length > 0) {
          setMessages(data.history)
          setTimeout(() => bottomRef.current?.scrollIntoView(), 50)
        }

      } else if (data.type === 'start') {
        setIsAiTyping(true)
        setMessages((prev) => [...prev, { role: 'assistant', content: '', isStreaming: true, created_at: new Date().toISOString() }])
        scrollToBottom()

      } else if (data.type === 'chunk') {
        setMessages((prev) => {
          const updated = [...prev]
          const last = updated[updated.length - 1]
          if (last?.role === 'assistant') {
            updated[updated.length - 1] = { ...last, content: last.content + data.content }
          }
          return updated
        })
        scrollToBottom()

      } else if (data.type === 'end') {
        setIsAiTyping(false)
        setMessages((prev) => {
          const updated = [...prev]
          const last = updated[updated.length - 1]
          if (last?.role === 'assistant') {
            updated[updated.length - 1] = { ...last, isStreaming: false }
          }
          return updated
        })
        if (!isAtBottomRef.current) {
          setNewMsgCount((n) => n + 1)
        }
        setTimeout(() => inputRef.current?.focus(), 0)

      } else if (data.type === 'error') {
        if (data.code === 'auth_failed') {

          showToast(data.message || '세션이 만료됐어요. 다시 로그인해주세요.', 'info')
          intentionalCloseRef.current = true
          logout()
        } else {
          showToast(data.message, 'error')
          navigate('/')
        }
      }
    }

    ws.onclose = () => {
      setIsConnected(false)
      if (!intentionalCloseRef.current) {
        if (!wasConnectedRef.current) {

          showToast('비공개 처리된 페르소나입니다', 'error')
          navigate(-1)
        } else {
          setIsDisconnected(true)
          reconnectTimerRef.current = setTimeout(() => {
            setIsDisconnected(false)
            setReconnectKey((k) => k + 1)
          }, 3000)
        }
      }
    }
    return () => {
      clearInterval(pingInterval)
      if (expiryTimer) clearTimeout(expiryTimer)
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current)
      intentionalCloseRef.current = true
      ws.close()
    }
  }, [personaId, reconnectKey])

  const clearHistory = async () => {
    await api.delete(`/chat/${personaId}/history`)
    setMessages([])
    showToast('대화 내용이 초기화됐어요.', 'success')
    setShowClearConfirm(false)
  }

  const sendMessage = () => {
    const text = input.trim()
    if (!text || !isConnected || isAiTyping) return
    setMessages((prev) => [...prev, { role: 'user', content: text, created_at: new Date().toISOString() }])
    wsRef.current?.send(text)
    setInput('')
    setTimeout(() => {
      inputRef.current?.focus()
      scrollToBottom(true)
    }, 0)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isComposingRef.current) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
    showToast('복사됐어요', 'success')
  }

  const formatTime = (iso?: string) => {
    if (!iso) return ''
    const d = new Date(iso)
    return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  }

  const canSend = isConnected && !isAiTyping && !!input.trim()
  const column: React.CSSProperties = { width: '100%', maxWidth: '760px', margin: '0 auto' }

  return (
    <>
    {showClearConfirm && (
      <ConfirmModal
        message="대화 내용을 초기화할까요?"
        subMessage="모든 대화 기록이 삭제되며 되돌릴 수 없어요."
        confirmLabel="초기화"
        danger
        onConfirm={clearHistory}
        onCancel={() => setShowClearConfirm(false)}
      />
    )}
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', background: c.bgPage, position: 'relative' }}>

      {/* 상단: 캐릭터 얼굴 · 이름 · 말투 */}
      <div style={{ flexShrink: 0, borderBottom: `1px solid ${c.border}` }}>
        <div style={{ ...column, maxWidth: '900px', height: '68px', padding: isMobile ? '0 0.75rem' : '0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => navigate(-1)}
            aria-label="뒤로"
            style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: c.bgCard, color: c.textPrimary, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >
            <ArrowLeft size={18} />
          </button>
          <button
            onClick={() => navigate(`/persona/${personaId}`)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', padding: 0, flex: 1, minWidth: 0, textAlign: 'left' }}
          >
            <PersonaAvatar name={personaName || '?'} avatarUrl={personaAvatar} size={42} radius="50%" />
            <span style={{ minWidth: 0 }}>
              <strong style={{ display: 'block', fontWeight: 800, color: c.textPrimary, fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{personaName || '연결 중...'}</strong>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: c.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                <i style={{ width: 7, height: 7, borderRadius: '50%', background: isConnected ? '#10b981' : c.borderStrong, flexShrink: 0 }} />
                {isConnected ? (personaSpeechStyle || '대화 가능') : '연결 중...'}
              </span>
            </span>
          </button>
          <button
            onClick={() => setShowClearConfirm(true)}
            style={{ fontSize: '0.8125rem', fontWeight: 600, color: c.textSecondary, background: c.bgCard, border: 'none', borderRadius: '999px', padding: '0.5rem 0.9rem', cursor: 'pointer', flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <RotateCcw size={14} /> 초기화
          </button>
        </div>
      </div>

      {isDisconnected && (
        <div style={{ background: '#fef3c7', padding: '0.625rem 1.25rem', flexShrink: 0 }}>
          <div style={{ ...column, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', color: '#92400e', fontWeight: 500 }}>연결이 끊어졌어요 · 3초 후 자동으로 다시 연결해요</span>
            <button
              onClick={() => { if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current); setIsDisconnected(false); setReconnectKey((k) => k + 1) }}
              style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#92400e', background: 'rgba(0,0,0,0.08)', border: 'none', borderRadius: '999px', padding: '0.3rem 0.8rem', cursor: 'pointer' }}
            >
              다시 연결
            </button>
          </div>
        </div>
      )}

      <div ref={scrollAreaRef} onScroll={handleScroll} style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '1rem 0.875rem 1.5rem' : '1.5rem 1.25rem 2rem' }}>
        <div style={{ ...column, display: 'flex', flexDirection: 'column', gap: '0.625rem', minHeight: '100%' }}>

          {/* 첫 메시지 전: 캐릭터 프로필을 크게 */}
          {messages.length === 0 && isConnected && personaName && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '1.5rem 0.5rem', textAlign: 'center' }}>
              <PersonaAvatar name={personaName} avatarUrl={personaAvatar} size={isMobile ? 132 : 168} radius="36px" />
              <h1 style={{ marginTop: '1.25rem', fontWeight: 900, color: c.textPrimary, fontSize: isMobile ? '1.5rem' : '1.875rem', letterSpacing: '-0.03em' }}>{personaName}</h1>
              {personaSpeechStyle && (
                <span style={{ marginTop: '0.75rem', padding: '0.55rem 0.95rem', borderRadius: '18px 18px 18px 4px', background: c.bgCard, color: c.textPrimary, fontSize: '0.875rem' }}>
                  말투 · {personaSpeechStyle}
                </span>
              )}
              {personaPersonality && (
                <p style={{ marginTop: '1rem', maxWidth: 460, color: c.textSecondary, fontSize: '0.9375rem', lineHeight: 1.75 }}>
                  {personaPersonality.length > 140 ? personaPersonality.slice(0, 140) + '...' : personaPersonality}
                </p>
              )}
              <p style={{ marginTop: '1.25rem', color: c.textMuted, fontSize: '0.8125rem' }}>첫 메시지를 보내면 대화가 시작돼요</p>
            </div>
          )}

          {messages.map((msg, i) => {
            const isUser = msg.role === 'user'
            const lastOfGroup = i === messages.length - 1 || messages[i + 1]?.role !== msg.role
            const firstOfGroup = i === 0 || messages[i - 1]?.role !== msg.role
            return (
              <div key={i} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', alignItems: 'flex-start', gap: '0.625rem', marginTop: firstOfGroup && i > 0 ? '0.5rem' : 0 }}>
                {!isUser && (
                  <span style={{ width: 36, flexShrink: 0 }}>
                    {firstOfGroup && <PersonaAvatar name={personaName || '?'} avatarUrl={personaAvatar} size={36} radius="50%" />}
                  </span>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', gap: '0.25rem', maxWidth: isMobile ? '80%' : '72%' }}>
                  {!isUser && firstOfGroup && (
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: c.textSecondary, padding: '0 0.25rem' }}>{personaName}</span>
                  )}
                  <div
                    onClick={() => !msg.isStreaming && copyMessage(msg.content)}
                    title="클릭하면 복사"
                    style={{
                      padding: '0.7rem 1rem',
                      borderRadius: isUser ? '20px 20px 6px 20px' : '6px 20px 20px 20px',
                      fontSize: '0.9375rem',
                      lineHeight: 1.65,
                      background: isUser ? c.accent : c.bgCard,
                      color: isUser ? '#fff' : c.textPrimary,
                      wordBreak: 'break-word',
                      cursor: msg.isStreaming ? 'default' : 'pointer',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {msg.isStreaming && msg.content === '' ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 0' }}>
                        {[0, 1, 2].map((j) => (
                          <span key={j} style={{ width: '7px', height: '7px', borderRadius: '50%', background: c.textMuted, display: 'inline-block', animation: 'typingBounce 1.2s ease infinite', animationDelay: `${j * 0.2}s` }} />
                        ))}
                      </span>
                    ) : (
                      <>
                        {msg.content}
                        {msg.isStreaming && (
                          <span style={{ display: 'inline-block', width: '3px', height: '14px', background: c.textMuted, marginLeft: '3px', verticalAlign: 'middle', borderRadius: '2px', animation: 'pulse 0.8s infinite' }} />
                        )}
                      </>
                    )}
                  </div>
                  {lastOfGroup && msg.created_at && !msg.isStreaming && (
                    <span style={{ fontSize: '0.6875rem', color: c.textMuted, padding: '0 0.25rem' }}>{formatTime(msg.created_at)}</span>
                  )}
                </div>
              </div>
            )
          })}

          <div ref={bottomRef} />
        </div>
      </div>

      {showScrollBtn && (
        <div style={{ position: 'absolute', bottom: isMobile ? '92px' : '104px', left: '50%', transform: 'translateX(-50%)', zIndex: 10 }}>
          <button
            onClick={() => scrollToBottom(true)}
            style={{ background: c.textPrimary, color: c.bgPage, border: 'none', borderRadius: '999px', padding: '0.5rem 1.1rem', fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 6px 18px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}
          >
            <ArrowDown size={14} /> {newMsgCount > 0 ? `새 메시지 ${newMsgCount}개` : '아래로'}
          </button>
        </div>
      )}

      {/* 입력: 떠 있는 둥근 입력창 */}
      <div style={{ flexShrink: 0, padding: isMobile ? '0.5rem 0.75rem 0.875rem' : '0.75rem 1.25rem 1.25rem' }}>
        <div style={{
          ...column, display: 'flex', gap: '0.5rem', alignItems: 'flex-end',
          background: c.bgCard, borderRadius: '26px', padding: '0.4rem 0.4rem 0.4rem 1.1rem',
          boxShadow: c.isDark ? '0 10px 30px rgba(0,0,0,0.35)' : '0 10px 30px rgba(20,20,20,0.08)',
        }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={isAiTyping ? `${personaName || '캐릭터'}가 답하는 중...` : `${personaName || '캐릭터'}에게 메시지 보내기${isMobile ? '' : ' (Shift+Enter 줄바꿈)'}`}
            disabled={!isConnected || isAiTyping}
            rows={1}
            onCompositionStart={() => { isComposingRef.current = true }}
            onCompositionEnd={() => { isComposingRef.current = false }}
            style={{
              flex: 1, padding: '0.7rem 0', border: 'none', outline: 'none', background: 'transparent',
              fontSize: '0.9375rem', color: (!isConnected || isAiTyping) ? c.textMuted : c.textPrimary,
              resize: 'none', lineHeight: 1.5, maxHeight: '120px', overflowY: 'auto', fontFamily: 'inherit',
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!canSend}
            aria-label="보내기"
            style={{
              width: 44, height: 44, borderRadius: '50%', border: 'none', flexShrink: 0,
              background: canSend ? c.accent : c.bgSoft, color: canSend ? '#fff' : c.textMuted,
              cursor: canSend ? 'pointer' : 'not-allowed', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s',
            }}
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </div>

    </div>
    </>
  )
}
