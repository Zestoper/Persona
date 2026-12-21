import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Heart, MessageCircle } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useIsMobile } from '../hooks/useIsMobile'
import { useThemeColors } from '../hooks/useThemeColors'
import PersonaAvatar from './PersonaAvatar'
import type { PersonaCardData as Persona } from './PersonaCard'

interface Props {
  personas: Persona[]                 // 인기순 첫 페이지 (대화 많은 순)
  favoritedIds: Set<number>
  onOpen: (id: number) => void
  onToggleFavorite: (id: number, e: React.MouseEvent) => void
}

const splitTags = (t: string | null) => (t ? t.split(',').map((x) => x.trim()).filter(Boolean) : [])

// 탐색 상단: 대화 많은 캐릭터 1위 스포트라이트 + 다음 순위 + 많이 쓰인 태그별 선반
export default function MarketplaceHighlights({ personas, favoritedIds, onOpen, onToggleFavorite }: Props) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const c = useThemeColors()

  const top = personas[0]
  const next = personas.slice(1, 5)

  // 첫 페이지에서 가장 많이 붙은 태그 2개를 선반으로 쓴다
  const shelfTags = useMemo(() => {
    const count = new Map<string, number>()
    personas.forEach((p) => splitTags(p.tags).forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)))
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => t)
  }, [personas])

  const [shelves, setShelves] = useState<{ tag: string; list: Persona[] }[]>([])
  useEffect(() => {
    let alive = true
    Promise.all(shelfTags.map((tag) =>
      api.get('/personas/public', { params: { sort: 'popular', tag, skip: 0, limit: 12 } })
        .then((res) => ({ tag, list: res.data as Persona[] }))
        .catch(() => ({ tag, list: [] as Persona[] })),
    )).then((r) => { if (alive) setShelves(r.filter((x) => x.list.length > 0)) })
    return () => { alive = false }
  }, [shelfTags])

  if (!top) return null
  const topTags = splitTags(top.tags)
  const startChat = () => {
    if (!user) { navigate('/login'); return }
    navigate(`/chat/${top.id}`)
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '1rem 1rem 0' : '1.5rem 2rem 0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 300px', gap: '1.25rem' }}>
        <section style={{ background: c.bgCard, borderRadius: 32, padding: isMobile ? '1rem' : '1.75rem', display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '1.25rem' : '2.5rem', alignItems: isMobile ? 'stretch' : 'center' }}>
          <button onClick={() => onOpen(top.id)} aria-label={`${top.name} 프로필 보기`} style={{ border: 'none', padding: 0, background: 'none', cursor: 'pointer', width: isMobile ? '100%' : 340, flexShrink: 0 }}>
            <PersonaAvatar name={top.name} avatarUrl={top.avatar_url} size="100%" radius="26px" />
          </button>
          <div style={{ minWidth: 0 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: c.accent }}>대화 많은 캐릭터 1위</span>
            <h2 style={{ fontSize: isMobile ? '1.75rem' : '2.5rem', fontWeight: 900, letterSpacing: '-0.04em', color: c.textPrimary, margin: '0.5rem 0 0' }}>{top.name}</h2>
            {top.speech_style && (
              <span style={{ display: 'inline-block', marginTop: '0.875rem', padding: '0.625rem 1rem', borderRadius: '18px 18px 18px 4px', background: c.bgSoft, fontSize: '0.9375rem', color: c.textPrimary }}>
                말투 · {top.speech_style}
              </span>
            )}
            <p style={{ marginTop: '1rem', fontSize: '1rem', lineHeight: 1.75, color: c.textSecondary, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{top.personality}</p>
            {topTags.length > 0 && <p style={{ marginTop: '0.75rem', fontSize: '0.8125rem', color: c.textSecondary }}>{topTags.map((t) => `#${t}`).join('  ')}</p>}
            <p style={{ marginTop: '0.375rem', fontSize: '0.8125rem', color: c.textMuted }}>
              대화 {top.chat_count.toLocaleString()}회{top.creator_nickname ? ` · by ${top.creator_nickname}` : ''}
            </p>
            <div style={{ display: 'flex', gap: '0.625rem', marginTop: '1.5rem' }}>
              <button onClick={startChat} style={{ height: 50, padding: '0 1.5rem', borderRadius: 25, border: 'none', background: c.accent, color: '#fff', fontWeight: 800, fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <MessageCircle size={18} /> 대화 시작
              </button>
              <button
                onClick={(e) => onToggleFavorite(top.id, e)}
                aria-label="즐겨찾기"
                style={{ width: 50, height: 50, borderRadius: 25, border: 'none', background: c.bgSoft, color: favoritedIds.has(top.id) ? '#ef4444' : c.textPrimary, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <Heart size={18} fill={favoritedIds.has(top.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </section>

        {next.length > 0 && (
          <aside style={{ background: c.bgCard, borderRadius: 32, padding: '1.5rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, color: c.textPrimary, margin: 0 }}>다음 순위</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0.625rem 0 0' }}>
              {next.map((p, i) => (
                <li key={p.id}>
                  <button onClick={() => onOpen(p.id)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
                    <PersonaAvatar name={p.name} avatarUrl={p.avatar_url} size={52} radius="50%" />
                    <span style={{ minWidth: 0 }}>
                      <b style={{ display: 'block', fontSize: '0.75rem', color: c.accent }}>{i + 2}</b>
                      <strong style={{ display: 'block', fontSize: '0.9375rem', color: c.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</strong>
                      <small style={{ fontSize: '0.75rem', color: c.textMuted }}>대화 {p.chat_count.toLocaleString()}회</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {shelves.map((shelf) => (
        <section key={shelf.tag} style={{ marginTop: isMobile ? '2rem' : '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.625rem' }}>
            <h3 style={{ fontSize: isMobile ? '1.25rem' : '1.5rem', fontWeight: 900, color: c.textPrimary, margin: 0 }}>#{shelf.tag}</h3>
            <span style={{ fontSize: '0.875rem', color: c.textMuted }}>{shelf.list.length}명</span>
            <button
              onClick={() => navigate(`/meet?tag=${encodeURIComponent(shelf.tag)}`)}
              style={{ marginLeft: 'auto', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, color: c.textSecondary, display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              만나기에서 넘겨보기 <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: isMobile ? '0.875rem' : '1.375rem', marginTop: '1rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {shelf.list.map((p) => (
              <button key={p.id} onClick={() => onOpen(p.id)} style={{ width: isMobile ? 120 : 148, flexShrink: 0, border: 'none', background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                <PersonaAvatar name={p.name} avatarUrl={p.avatar_url} size="100%" radius="28px" />
                <strong style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.9375rem', color: c.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</strong>
                {p.speech_style && <span style={{ display: 'block', marginTop: 3, fontSize: '0.75rem', color: c.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.speech_style}</span>}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 5, fontSize: '0.75rem', color: c.textMuted }}><MessageCircle size={12} /> {p.chat_count.toLocaleString()}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
