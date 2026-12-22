import { useThemeColors } from '../hooks/useThemeColors'
import PersonaAvatar from './PersonaAvatar'

interface Props {
  name: string
  avatarSrc: string | null
  speechStyle: string
  personality: string
  tags: string[]
  isPublic: boolean
}

// 만들기 · 수정 화면 왼쪽: 입력하는 대로 만나기 카드처럼 보여준다
export default function PersonaPreviewCard({ name, avatarSrc, speechStyle, personality, tags, isPublic }: Props) {
  const c = useThemeColors()
  const shown = name.trim() || '이름을 입력하세요'
  return (
    <div>
      <p style={{ fontSize: '0.8125rem', fontWeight: 800, color: c.accent, margin: '0 0 0.75rem 0.25rem' }}>미리보기</p>
      <article style={{ borderRadius: 30, overflow: 'hidden', background: c.bgCard, boxShadow: c.isDark ? '0 20px 50px rgba(0,0,0,0.4)' : '0 20px 50px rgba(20,20,20,0.08)' }}>
        <PersonaAvatar name={shown} avatarUrl={avatarSrc} size="100%" radius="0" />
        <div style={{ padding: '1.125rem 1.375rem 1.375rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.03em', margin: 0, color: name.trim() ? c.textPrimary : c.textMuted }}>{shown}</h2>
          <p style={{ marginTop: '0.375rem', fontSize: '0.875rem', fontWeight: 600, color: speechStyle.trim() ? c.accent : c.textMuted }}>
            말투 · {speechStyle.trim() || '아직 비어 있어요'}
          </p>
          <p style={{ marginTop: '0.625rem', fontSize: '0.875rem', lineHeight: 1.7, color: personality.trim() ? c.textSecondary : c.textMuted, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {personality.trim() || '성격을 적으면 여기에 보여요'}
          </p>
          <div style={{ marginTop: '0.625rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.8125rem', color: c.textMuted }}>
            {tags.map((t) => <span key={t}>#{t}</span>)}
            <span style={{ marginLeft: 'auto' }}>{isPublic ? '공개 · 만나기 · 탐색에 보여요' : '비공개 · 나만 대화'}</span>
          </div>
        </div>
      </article>
    </div>
  )
}
