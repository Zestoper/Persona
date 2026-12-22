import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useThemeColors } from '../hooks/useThemeColors'
import { useIsMobile } from '../hooks/useIsMobile'
import { useToast } from '../context/ToastContext'
import PersonaAvatar from '../components/PersonaAvatar'
import { SkeletonCard } from '../components/Skeleton'
import { ArrowLeft, Copy, Flag, Heart, MessageCircle, Pencil } from 'lucide-react'

interface Persona {
  id: number
  user_id: number
  name: string
  personality: string
  background: string | null
  speech_style: string | null
  is_public: boolean
  chat_count: number
  avatar_url: string | null
  tags: string | null
  created_at: string
  creator_nickname: string | null
}

const REPORT_REASONS = ['욕설/혐오발언', '성인물', '스팸/광고', '사기/사칭', '기타']

export default function PersonaDetailPage() {
  const { personaId } = useParams<{ personaId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const c = useThemeColors()
  const isMobile = useIsMobile()
  const { showToast } = useToast()

  const [persona, setPersona] = useState<Persona | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isFavorited, setIsFavorited] = useState(false)
  const [favLoading, setFavLoading] = useState(false)
  const [forkLoading, setForkLoading] = useState(false)
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reportDesc, setReportDesc] = useState('')
  const [reportLoading, setReportLoading] = useState(false)

  useEffect(() => {
    if (!personaId) return
    setIsLoading(true)
    api.get(`/personas/${personaId}`)
      .then((res) => setPersona(res.data))
      .catch(() => navigate('/'))
      .finally(() => setIsLoading(false))
  }, [personaId, navigate])

  useEffect(() => {
    if (!user || !personaId) return
    api.get('/favorites/ids')
      .then((res) => setIsFavorited((res.data.ids as number[]).includes(Number(personaId))))
      .catch(() => {})
  }, [user, personaId])

  const handleChat = () => {
    if (!user) { navigate('/login'); return }
    navigate(`/chat/${personaId}`)
  }

  const handleToggleFavorite = async () => {
    if (!user) { showToast('로그인이 필요해요', 'info'); navigate('/login'); return }
    setFavLoading(true)
    try {
      const res = await api.post(`/favorites/${personaId}`)
      setIsFavorited(res.data.is_favorited)
      showToast(res.data.is_favorited ? '즐겨찾기에 추가됐어요' : '즐겨찾기에서 제거됐어요', res.data.is_favorited ? 'success' : 'info')
    } catch {
      showToast('오류가 발생했어요', 'error')
    } finally {
      setFavLoading(false)
    }
  }

  const handleFork = async () => {
    if (!user) { navigate('/login'); return }
    setForkLoading(true)
    try {
      await api.post(`/personas/${personaId}/fork`)
      showToast('내 페르소나로 복사됐어요!', 'success')
      navigate('/my')
    } catch {
      showToast('복사에 실패했어요', 'error')
    } finally {
      setForkLoading(false)
    }
  }

  const handleReport = async () => {
    if (!reportReason) { showToast('신고 사유를 선택해주세요', 'info'); return }
    setReportLoading(true)
    try {
      await api.post('/reports', { persona_id: Number(personaId), reason: reportReason, description: reportDesc || null })
      showToast('신고가 접수됐어요. 검토 후 처리됩니다.', 'success')
      setShowReportModal(false)
      setReportReason('')
      setReportDesc('')
    } catch (err: any) {
      showToast(err?.response?.data?.detail || '신고에 실패했어요', 'error')
    } finally {
      setReportLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div style={{ minHeight: 'calc(100vh - 64px)', background: c.bgPage, padding: isMobile ? '1.25rem 1rem' : '2rem 1.5rem' }}>
        <div style={{ maxWidth: isMobile ? '420px' : '400px', margin: '0 auto' }}>
          <SkeletonCard c={c} />
        </div>
      </div>
    )
  }

  if (!persona) return null

  const tags = persona.tags ? persona.tags.split(',').filter(Boolean) : []
  const isOwner = user?.id === persona.user_id
  const canFork = user && persona.is_public && !isOwner
  const canReport = user && !isOwner

  const softBtn: React.CSSProperties = {
    height: 50, padding: '0 1.1rem', borderRadius: 25, border: 'none', background: c.bgSoft, color: c.textPrimary,
    cursor: 'pointer', fontSize: '0.9375rem', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', background: c.bgPage }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: isMobile ? '1rem 1rem 3rem' : '1.75rem 2rem 4rem' }}>
        <button
          onClick={() => navigate(-1)}
          style={{ background: c.bgCard, border: 'none', color: c.textPrimary, borderRadius: '999px', padding: '0.5rem 1rem', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
        >
          <ArrowLeft size={15} /> 뒤로
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '400px 1fr', gap: isMobile ? '1.25rem' : '2.5rem', marginTop: '1.25rem', alignItems: 'start' }}>
          {/* 왼쪽: 캐릭터 얼굴 */}
          <div style={{ background: c.bgCard, borderRadius: 32, padding: '1rem', position: isMobile ? 'static' : 'sticky', top: '88px' }}>
            <PersonaAvatar name={persona.name} avatarUrl={persona.avatar_url} size="100%" radius="24px" />
          </div>

          {/* 오른쪽: 소개 · 버튼 · 성격 · 배경 */}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h1 style={{ color: c.textPrimary, fontSize: isMobile ? '1.875rem' : '2.5rem', fontWeight: 900, letterSpacing: '-0.04em', margin: 0 }}>{persona.name}</h1>
              {!persona.is_public && (
                <span style={{ background: c.bgSoft, color: c.textSecondary, fontSize: '0.75rem', padding: '0.25rem 0.6rem', borderRadius: '999px', fontWeight: 700 }}>비공개</span>
              )}
            </div>
            {persona.speech_style && (
              <span style={{ display: 'inline-block', marginTop: '0.875rem', padding: '0.625rem 1rem', borderRadius: '18px 18px 18px 4px', background: c.bgCard, color: c.textPrimary, fontSize: '0.9375rem' }}>
                말투 · {persona.speech_style}
              </span>
            )}
            <p style={{ color: c.textMuted, fontSize: '0.875rem', margin: '0.875rem 0 0' }}>
              대화 {persona.chat_count.toLocaleString()}회{persona.creator_nickname ? ` · by ${persona.creator_nickname}` : ''}
            </p>
            {tags.length > 0 && (
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', color: c.textSecondary, display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
                {tags.map((tag) => <span key={tag}>#{tag}</span>)}
              </p>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={handleChat}
                style={{ ...softBtn, padding: '0 1.6rem', background: c.accent, color: '#fff', fontSize: '1rem', fontWeight: 800, flex: isMobile ? '1 1 100%' : '0 0 auto', justifyContent: 'center' }}
              >
                <MessageCircle size={18} /> 대화 시작
              </button>
              {user && (
                <button
                  onClick={handleToggleFavorite}
                  disabled={favLoading}
                  aria-label="즐겨찾기"
                  style={{ ...softBtn, color: isFavorited ? '#ef4444' : c.textPrimary }}
                >
                  <Heart size={17} fill={isFavorited ? 'currentColor' : 'none'} /> 즐겨찾기
                </button>
              )}
              {canFork && (
                <button onClick={handleFork} disabled={forkLoading} style={softBtn}>
                  {forkLoading ? '복사 중...' : <><Copy size={16} /> 내 캐릭터로 복사</>}
                </button>
              )}
              {isOwner && (
                <button onClick={() => navigate(`/edit/${persona.id}`)} style={softBtn}>
                  <Pencil size={16} /> 수정하기
                </button>
              )}
            </div>

            <Section title="성격" c={c}>
              <p style={{ color: c.textSecondary, lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>{persona.personality}</p>
            </Section>
            {persona.background && (
              <Section title="배경스토리" c={c}>
                <p style={{ color: c.textSecondary, lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>{persona.background}</p>
              </Section>
            )}

            {canReport && (
              <button
                onClick={() => setShowReportModal(true)}
                style={{ marginTop: '0.5rem', background: 'none', border: 'none', color: c.textMuted, cursor: 'pointer', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: 0 }}
              >
                <Flag size={13} /> 이 캐릭터 신고하기
              </button>
            )}
          </div>
        </div>
      </div>

      {showReportModal && (
        <div
          onClick={() => setShowReportModal(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: c.bgCard, borderRadius: '20px', padding: '1.75rem', width: '100%', maxWidth: '440px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}
          >
            <h2 style={{ color: c.textPrimary, fontSize: '1.125rem', fontWeight: 700, margin: '0 0 1.25rem 0' }}>페르소나 신고</h2>

            <p style={{ color: c.textSecondary, fontSize: '0.875rem', marginBottom: '1rem' }}>신고 사유를 선택해주세요</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
              {REPORT_REASONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setReportReason(r)}
                  style={{
                    padding: '0.625rem 1rem', borderRadius: '10px', textAlign: 'left', cursor: 'pointer',
                    border: `1.5px solid ${reportReason === r ? '#2b4cff' : c.borderStrong}`,
                    background: reportReason === r ? (c.isDark ? '#1c2350' : '#edf0ff') : c.bgSoft,
                    color: reportReason === r ? '#2b4cff' : c.textLabel,
                    fontWeight: reportReason === r ? 600 : 400,
                    fontSize: '0.9375rem',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>

            <textarea
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              placeholder="추가 설명 (선택)"
              rows={3}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: `1.5px solid ${c.borderStrong}`, background: c.bgInput, color: c.textPrimary, fontSize: '0.9375rem', resize: 'none', outline: 'none', boxSizing: 'border-box', marginBottom: '1.25rem' }}
            />

            <div style={{ display: 'flex', gap: '0.625rem' }}>
              <button
                onClick={() => setShowReportModal(false)}
                style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: `1.5px solid ${c.borderStrong}`, background: 'none', color: c.textSecondary, cursor: 'pointer', fontSize: '0.9375rem', fontWeight: 500 }}
              >
                취소
              </button>
              <button
                onClick={handleReport}
                disabled={reportLoading || !reportReason}
                style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: 'none', background: reportReason ? '#ef4444' : c.bgSoft, color: reportReason ? 'white' : c.textMuted, cursor: reportReason ? 'pointer' : 'default', fontSize: '0.9375rem', fontWeight: 600 }}
              >
                {reportLoading ? '신고 중...' : '신고하기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({ title, children, c }: { title: string; children: React.ReactNode; c: ReturnType<typeof useThemeColors> }) {
  return (
    <div style={{ background: c.bgCard, borderRadius: '24px', padding: '1.5rem 1.625rem', marginTop: '1rem' }}>
      <h3 style={{ color: c.textPrimary, fontSize: '1rem', fontWeight: 800, margin: '0 0 0.75rem 0' }}>{title}</h3>
      {children}
    </div>
  )
}
