import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Heart, MessageCircle, SearchX } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useIsMobile } from '../hooks/useIsMobile'
import { useThemeColors } from '../hooks/useThemeColors'
import PersonaAvatar from '../components/PersonaAvatar'
import type { PersonaCardData as Persona } from '../components/PersonaCard'

const TAGS = ['친구', '연인', '멘토', '캐릭터', '판타지', '학교', '직장', '힐링']
const LIMIT = 50

// 만나기: 공개 캐릭터를 한 명씩 크게 보여주고 좌우로 넘긴다 (데이터는 마켓플레이스와 같은 /personas/public)
export default function MeetPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()
  const isMobile = useIsMobile()
  const c = useThemeColors()

  const [params] = useSearchParams()
  // 탐색의 태그 선반에서 넘어오면 그 태그로 시작한다
  const [tag, setTag] = useState(() => params.get('tag') ?? '')
  const [result, setResult] = useState<{ tag: string; list: Persona[] } | null>(null)
  const [idx, setIdx] = useState(0)
  const [favoritedIds, setFavoritedIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    let alive = true
    api.get('/personas/public', { params: { sort: 'popular', tag, skip: 0, limit: LIMIT } })
      .then((res) => { if (alive) { setResult({ tag, list: res.data }); setIdx(0) } })
      .catch(() => { if (alive) setResult({ tag, list: [] }) })
    return () => { alive = false }
  }, [tag])

  useEffect(() => {
    if (!user) return
    api.get('/favorites/ids').then((res) => setFavoritedIds(new Set(res.data.ids))).catch(() => {})
  }, [user])

  const list = result?.tag === tag ? result.list : null
  const count = list?.length ?? 0
  const go = useCallback((d: number) => {
    if (count < 2) return
    setIdx((i) => (i + d + count) % count)
  }, [count])

  // ── 넘기기 인터랙션 ──
  // 끌면 카드가 손가락을 따라 기울고 · 기준 거리(또는 빠르게 튕김)를 넘기면 화면 밖으로 날아간 뒤 다음 카드가 들어온다
  // 왼쪽으로 넘기면 다음 · 오른쪽으로 넘기면 이전
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [leaving, setLeaving] = useState<0 | 1 | -1>(0)   // 날아가는 방향 (-1 왼쪽 · 1 오른쪽)
  const drag = useRef({ on: false, startX: 0, lastX: 0, lastT: 0, v: 0, moved: false })
  const SWIPE_DIST = 110
  const SWIPE_SPEED = 0.6   // px/ms

  const flip = useCallback((d: number) => {
    if (count < 2 || leaving) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setDx(0); go(d); return }
    setLeaving(d === 1 ? -1 : 1)
    window.setTimeout(() => {
      go(d)
      setLeaving(0)
      setDx(0)
    }, 260)
  }, [count, leaving, go])

  const onPointerDown = (e: React.PointerEvent) => {
    if (leaving || count < 2) return
    drag.current = { on: true, startX: e.clientX, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    const nx = e.clientX - d.startX
    if (!d.moved && Math.abs(nx) > 6) {
      d.moved = true
      setDragging(true)
      // 실제로 끌기 시작했을 때만 포인터를 카드에 묶는다 (그냥 누르면 프로필로 가는 클릭이 그대로 동작)
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.v = (e.clientX - d.lastX) / dt
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    if (d.moved) setDx(nx)
  }
  const onPointerUp = () => {
    const d = drag.current
    if (!d.on) return
    d.on = false
    setDragging(false)
    if (!d.moved) return
    if (dx < -SWIPE_DIST || d.v < -SWIPE_SPEED) flip(1)
    else if (dx > SWIPE_DIST || d.v > SWIPE_SPEED) flip(-1)
    else setDx(0)   // 기준을 못 넘으면 제자리로
  }

  // 키보드 좌우 화살표로도 넘긴다
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.key === 'ArrowLeft') flip(-1)
      if (e.key === 'ArrowRight') flip(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flip])

  const cur = list && count > 0 ? list[idx % count] : null
  const prev = list && count > 2 ? list[(idx - 1 + count) % count] : null
  const next = list && count > 1 ? list[(idx + 1) % count] : null

  const startChat = (p: Persona) => {
    if (!user) { showToast('로그인하면 바로 대화할 수 있어요', 'info'); navigate('/login'); return }
    navigate(`/chat/${p.id}`)
  }

  const toggleFavorite = async (p: Persona) => {
    if (!user) { showToast('로그인이 필요해요', 'info'); navigate('/login'); return }
    try {
      const res = await api.post(`/favorites/${p.id}`)
      setFavoritedIds((prevIds) => {
        const s = new Set(prevIds)
        if (res.data.is_favorited) s.add(p.id)
        else s.delete(p.id)
        return s
      })
      showToast(res.data.is_favorited ? '즐겨찾기에 추가됐어요' : '즐겨찾기에서 제거됐어요', res.data.is_favorited ? 'success' : 'info')
    } catch {
      showToast('오류가 발생했어요', 'error')
    }
  }

  const tags = cur?.tags ? cur.tags.split(',').filter(Boolean) : []
  const cardW = isMobile ? 'min(92vw, 400px)' : '430px'
  const roundBtn: React.CSSProperties = {
    width: 60, height: 60, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: c.bgCard, color: c.textPrimary, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: c.isDark ? '0 10px 30px rgba(0,0,0,0.45)' : '0 10px 30px rgba(20,20,20,0.12)',
  }

  const side = (p: Persona | null, dir: 'l' | 'r') => p && !isMobile && (
    <button
      onClick={() => flip(dir === 'l' ? -1 : 1)}
      aria-label={`${p.name} 보기`}
      style={{
        width: 300, borderRadius: 30, overflow: 'hidden', background: c.bgCard, border: 'none', cursor: 'pointer', padding: 0,
        opacity: 0.55, textAlign: 'left',
        transform: dir === 'l' ? 'rotate(-4deg)' : 'rotate(4deg)',
        margin: dir === 'l' ? '0 -60px 0 0' : '0 0 0 -60px',
      }}
    >
      <PersonaAvatar name={p.name} avatarUrl={p.avatar_url} size="100%" radius="0" />
      <p style={{ padding: '1rem 1.25rem 1.25rem', fontSize: '1.125rem', fontWeight: 800, color: c.textPrimary, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
    </button>
  )

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', background: c.bgPage, padding: isMobile ? '1rem 0 2.5rem' : '1rem 0 3rem', overflow: 'hidden' }}>
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: isMobile ? 'flex-start' : 'center', overflowX: 'auto', padding: '0 1rem' }}>
        {['', ...TAGS, ...(tag && !TAGS.includes(tag) ? [tag] : [])].map((t) => (
          <button
            key={t || 'all'}
            onClick={() => setTag(t)}
            style={{
              padding: '0.45rem 0.9rem', borderRadius: '999px', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
              fontSize: '0.8125rem', fontWeight: 700,
              background: tag === t ? c.textPrimary : c.bgCard, color: tag === t ? c.bgPage : c.textSecondary,
            }}
          >
            {t ? `#${t}` : '전체'}
          </button>
        ))}
      </div>

      {list === null && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
          <div style={{ width: cardW, height: 600, borderRadius: 34, background: c.bgCard, animation: 'pulse 1.5s ease-in-out infinite' }} />
        </div>
      )}

      {list !== null && !cur && (
        <div style={{ textAlign: 'center', padding: '6rem 1rem' }}>
          <SearchX size={32} color={c.textMuted} strokeWidth={1.75} style={{ display: 'block', margin: '0 auto' }} />
          <p style={{ color: c.textSecondary, marginTop: '1rem' }}>{tag ? `#${tag} 태그의 공개 캐릭터가 아직 없어요` : '아직 공개된 캐릭터가 없어요'}</p>
        </div>
      )}

      {cur && (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '1.5rem' }}>
            {side(prev, 'l')}
            <article
              key={cur.id}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onDragStart={(e) => e.preventDefault()}
              style={{
                width: cardW, borderRadius: 34, overflow: 'hidden', background: c.bgCard, position: 'relative', zIndex: 2,
                boxShadow: c.isDark ? '0 30px 80px rgba(0,0,0,0.5)' : '0 30px 80px rgba(20,20,20,0.14)',
                touchAction: 'pan-y', userSelect: 'none', cursor: dragging ? 'grabbing' : 'grab',
                transform: leaving
                  ? `translateX(${leaving * 130}%) rotate(${leaving * 18}deg)`
                  : `translateX(${dx}px) rotate(${dx * 0.05}deg)`,
                opacity: leaving ? 0 : 1,
                transition: dragging ? 'none' : leaving ? 'transform 0.26s ease-in, opacity 0.26s ease-in' : 'transform 0.25s cubic-bezier(.2,.8,.3,1.2)',
                animation: 'meet-card-in 0.32s cubic-bezier(.2,.8,.3,1)',
              }}
            >
              {/* 끄는 방향 안내 */}
              {dx !== 0 && !leaving && (
                <span style={{
                  position: 'absolute', top: 18, [dx < 0 ? 'right' : 'left']: 18, zIndex: 1,
                  padding: '0.35rem 0.8rem', borderRadius: 14, background: c.accent, color: '#fff', fontSize: '0.8125rem', fontWeight: 800,
                  opacity: Math.min(1, Math.abs(dx) / SWIPE_DIST),
                }}>
                  {dx < 0 ? '다음 캐릭터' : '이전 캐릭터'}
                </span>
              )}
              <button
                onClick={(e) => {
                  // 끌다가 놓은 경우는 프로필로 가지 않는다
                  if (drag.current.moved) { e.preventDefault(); drag.current.moved = false; return }
                  navigate(`/persona/${cur.id}`)
                }} aria-label={`${cur.name} 프로필 보기`} style={{ display: 'block', width: '100%', border: 'none', padding: 0, cursor: 'pointer', background: 'none' }}>
                <PersonaAvatar name={cur.name} avatarUrl={cur.avatar_url} size="100%" radius="0" />
              </button>
              <span style={{ position: 'absolute', left: 18, top: 18, opacity: dx === 0 ? 1 : 0, transition: 'opacity 0.15s', padding: '0.35rem 0.75rem', borderRadius: 14, background: 'rgba(20,20,20,0.7)', color: '#fff', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MessageCircle size={13} /> 대화 {cur.chat_count.toLocaleString()}회
              </span>
              <div style={{ padding: '1.25rem 1.5rem 3.25rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 900, color: c.textPrimary, margin: 0, letterSpacing: '-0.03em' }}>{cur.name}</h1>
                {cur.speech_style && <p style={{ marginTop: '0.4rem', fontSize: '0.875rem', color: c.accent, fontWeight: 600 }}>말투 · {cur.speech_style}</p>}
                <p style={{ marginTop: '0.625rem', fontSize: '0.9rem', lineHeight: 1.7, color: c.textSecondary, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{cur.personality}</p>
                <div style={{ marginTop: '0.625rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.8125rem', color: c.textMuted }}>
                  {tags.map((t) => <span key={t}>#{t}</span>)}
                  {cur.creator_nickname && <span style={{ marginLeft: 'auto' }}>by {cur.creator_nickname}</span>}
                </div>
              </div>
            </article>
            {side(next, 'r')}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.875rem', marginTop: '-30px', position: 'relative', zIndex: 3 }}>
            <button style={roundBtn} onClick={() => flip(-1)} aria-label="이전 캐릭터" disabled={count < 2}><ArrowLeft size={22} /></button>
            <button
              onClick={() => startChat(cur)}
              style={{ ...roundBtn, width: 'auto', padding: '0 1.75rem', borderRadius: 30, background: c.accent, color: '#fff', fontWeight: 800, fontSize: '1.0625rem', gap: 8 }}
            >
              <MessageCircle size={20} /> 대화 시작
            </button>
            <button style={{ ...roundBtn, color: favoritedIds.has(cur.id) ? '#ef4444' : c.textPrimary }} onClick={() => toggleFavorite(cur)} aria-label="즐겨찾기">
              <Heart size={22} fill={favoritedIds.has(cur.id) ? 'currentColor' : 'none'} />
            </button>
            <button style={roundBtn} onClick={() => flip(1)} aria-label="다음 캐릭터" disabled={count < 2}><ArrowRight size={22} /></button>
          </div>
          <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8125rem', color: c.textMuted }}>
            {idx % count + 1} / {count} · 카드를 좌우로 끌거나 화살표로 넘겨보세요
          </p>
          <style>{`
            @keyframes meet-card-in { from { transform: scale(0.92); opacity: 0 } to { transform: scale(1); opacity: 1 } }
            @media (prefers-reduced-motion: reduce) { article { animation: none !important; transition: none !important } }
          `}</style>
        </>
      )}
    </div>
  )
}
