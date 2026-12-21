import { useState } from 'react'
import PersonaAvatar from './PersonaAvatar'
import { useThemeColors } from '../hooks/useThemeColors'
import { Heart, MessageCircle } from 'lucide-react'

export interface PersonaCardData {
  id: number
  name: string
  personality: string
  speech_style: string | null
  chat_count: number
  avatar_url: string | null
  tags: string | null
  creator_nickname: string | null
}

export default function PersonaCard({
  persona, isFavorited, onClick, onToggleFavorite, c,
}: {
  persona: PersonaCardData
  isFavorited: boolean
  onClick: () => void
  onToggleFavorite: (e: React.MouseEvent) => void
  c: ReturnType<typeof useThemeColors>
}) {
  const [hovered, setHovered] = useState(false)
  const tags = persona.tags ? persona.tags.split(',').filter(Boolean) : []

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: c.bgCard,
        borderRadius: '24px',
        padding: '0.75rem 0.75rem 1rem',
        boxShadow: hovered ? c.shadowHover : c.shadowCard,
        cursor: 'pointer',
        transition: 'box-shadow 0.18s ease, transform 0.18s ease',
        transform: hovered ? 'translateY(-3px)' : 'none',
        position: 'relative',
        display: 'flex', flexDirection: 'column',
      }}
    >
      {/* 캐릭터 얼굴이 카드의 주인공 */}
      <div style={{ position: 'relative' }}>
        <PersonaAvatar name={persona.name} avatarUrl={persona.avatar_url} size="100%" radius="18px" />
        <button
          onClick={onToggleFavorite}
          aria-label={isFavorited ? '즐겨찾기 해제' : '즐겨찾기'}
          style={{
            position: 'absolute', top: '0.625rem', right: '0.625rem',
            width: 34, height: 34, borderRadius: '50%', border: 'none', cursor: 'pointer',
            background: 'rgba(255,255,255,0.85)', color: isFavorited ? '#ef4444' : '#55554f',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Heart size={17} fill={isFavorited ? 'currentColor' : 'none'} />
        </button>
        <span style={{
          position: 'absolute', left: '0.625rem', bottom: '0.625rem',
          padding: '0.25rem 0.5rem', borderRadius: '8px', background: 'rgba(20,20,20,0.7)', color: '#fff',
          fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
        }}>
          <MessageCircle size={12} /> {persona.chat_count.toLocaleString()}
        </span>
      </div>

      <div style={{ padding: '0.875rem 0.375rem 0', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontWeight: 800, color: c.textPrimary, fontSize: '1rem', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {persona.name}
        </h3>
        {persona.speech_style && (
          <p style={{ fontSize: '0.8125rem', color: c.accent, margin: '0.25rem 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {persona.speech_style}
          </p>
        )}
        <p style={{ fontSize: '0.8125rem', color: c.textSecondary, lineHeight: 1.55, margin: '0.5rem 0 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {persona.personality}
        </p>
        <div style={{ marginTop: 'auto', paddingTop: '0.625rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} style={{ fontSize: '0.75rem', color: c.textMuted }}>#{tag}</span>
          ))}
          {persona.creator_nickname && (
            <span style={{ fontSize: '0.75rem', color: c.textMuted, marginLeft: 'auto' }}>by {persona.creator_nickname}</span>
          )}
        </div>
      </div>
    </div>
  )
}
