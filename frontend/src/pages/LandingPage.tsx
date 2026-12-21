import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, LayoutGrid, MessageCircle, Moon, UserRoundPen, Wand2 } from 'lucide-react'
import api from '../api/client'
import { useThemeColors } from '../hooks/useThemeColors'
import { useIsMobile } from '../hooks/useIsMobile'
import PersonaAvatar from '../components/PersonaAvatar'
import type { PersonaCardData as Persona } from '../components/PersonaCard'

// 실제로 있는 기능만 적는다
const FEATURES = [
  { icon: UserRoundPen, title: '나만의 AI 캐릭터', desc: '이름 · 성격 · 말투 · 배경스토리를 직접 정해서 캐릭터를 만들어요.' },
  { icon: Wand2, title: 'AI 자동 채우기', desc: '이름만 적으면 AI가 성격 · 배경 · 말투를 제안해요.' },
  { icon: MessageCircle, title: '실시간 스트리밍 대화', desc: '답변이 타이핑하듯 바로바로 보여요. 새로고침해도 대화가 남아요.' },
  { icon: BookOpen, title: '설정집', desc: '세계관 · 인물 · 사건을 적어 두면 메시지마다 관련된 설정만 골라 대화에 반영해요.' },
  { icon: LayoutGrid, title: '탐색 · 컬렉션', desc: '다른 사람이 공개한 캐릭터를 찾아보고 내 계정으로 복사해 고칠 수 있어요.' },
  { icon: Moon, title: '다크 모드', desc: '밝은 화면과 어두운 화면을 언제든 바꿀 수 있어요.' },
]

const STEPS = [
  { num: '1', title: '캐릭터 만들기', desc: '직접 적거나 AI 자동 채우기로 시작해요.' },
  { num: '2', title: '바로 대화', desc: '정한 성격과 말투 그대로 답해요.' },
  { num: '3', title: '공개하고 발견하기', desc: '공개하면 다른 사람도 만나기 · 탐색에서 대화할 수 있어요.' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const c = useThemeColors()
  const isMobile = useIsMobile()

  // 히어로에는 실제 공개 캐릭터를 대화 많은 순으로 보여준다
  const [top, setTop] = useState<Persona[] | null>(null)
  useEffect(() => {
    api.get('/personas/public', { params: { sort: 'popular', skip: 0, limit: 6 } })
      .then((res) => setTop(res.data))
      .catch(() => setTop([]))
  }, [])

  const btnInk: React.CSSProperties = {
    height: 54, padding: '0 1.75rem', borderRadius: 27, border: 'none', cursor: 'pointer',
    background: c.accent, color: '#fff', fontWeight: 800, fontSize: '1rem',
    display: 'inline-flex', alignItems: 'center', gap: 8,
  }
  const btnSoft: React.CSSProperties = { ...btnInk, background: c.bgCard, color: c.textPrimary }

  return (
    <div style={{ background: c.bgPage }}>
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '2.5rem 1rem 3rem' : '4.5rem 2rem 5rem', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.05fr 1fr', gap: isMobile ? '2.5rem' : '3rem', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: isMobile ? '2.25rem' : '3.5rem', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.045em', color: c.textPrimary, margin: 0 }}>
            성격과 말투를 정한<br />AI 캐릭터와 대화해요
          </h1>
          <p style={{ marginTop: '1.25rem', fontSize: isMobile ? '1rem' : '1.125rem', lineHeight: 1.75, color: c.textSecondary, maxWidth: 480 }}>
            직접 만든 캐릭터와 이야기하고 다른 사람이 공개한 캐릭터도 넘겨보며 만나보세요.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', flexWrap: 'wrap' }}>
            <button style={btnInk} onClick={() => navigate('/meet')}>캐릭터 만나기 <ArrowRight size={18} /></button>
            <button style={btnSoft} onClick={() => navigate('/register')}>무료로 시작하기</button>
          </div>
        </div>

        <div style={{ background: c.bgCard, borderRadius: 32, padding: isMobile ? '1rem' : '1.5rem' }}>
          <p style={{ fontSize: '0.8125rem', fontWeight: 800, color: c.accent, margin: '0.25rem 0.25rem 0.875rem' }}>지금 대화 많은 캐릭터</p>
          {top === null && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              {[0, 1, 2].map((i) => <div key={i} style={{ aspectRatio: '1 / 1', borderRadius: 22, background: c.bgSoft, animation: 'pulse 1.5s ease-in-out infinite' }} />)}
            </div>
          )}
          {top !== null && top.length === 0 && (
            <p style={{ padding: '2rem 0.25rem', color: c.textMuted, fontSize: '0.9375rem' }}>아직 공개된 캐릭터가 없어요. 첫 캐릭터를 만들어 보세요.</p>
          )}
          {top !== null && top.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              {top.slice(0, isMobile ? 3 : 6).map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => navigate(`/persona/${p.id}`)}
                  style={{ gridColumn: i === 0 && !isMobile ? 'span 2' : undefined, gridRow: i === 0 && !isMobile ? 'span 2' : undefined, border: 'none', background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', position: 'relative' }}
                >
                  <PersonaAvatar name={p.name} avatarUrl={p.avatar_url} size="100%" radius="22px" />
                  <span style={{ position: 'absolute', left: 8, right: 8, bottom: 8, padding: '0.3rem 0.6rem', borderRadius: 10, background: 'rgba(20,20,20,0.7)', color: '#fff', fontSize: i === 0 ? '0.875rem' : '0.75rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '1rem 1rem 3rem' : '1rem 2rem 5rem' }}>
        <h2 style={{ fontSize: isMobile ? '1.5rem' : '2rem', fontWeight: 900, letterSpacing: '-0.03em', color: c.textPrimary, margin: '0 0 1.5rem' }}>할 수 있는 것</h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '1rem' }}>
          {FEATURES.map((f) => (
            <div key={f.title} style={{ background: c.bgCard, borderRadius: 24, padding: '1.5rem' }}>
              <div style={{ width: 42, height: 42, borderRadius: 14, background: c.bgSoft, color: c.textPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><f.icon size={20} strokeWidth={1.8} /></div>
              <h3 style={{ marginTop: '1rem', fontSize: '1.0625rem', fontWeight: 800, color: c.textPrimary }}>{f.title}</h3>
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', lineHeight: 1.65, color: c.textSecondary }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '0 1rem 3rem' : '0 2rem 5rem' }}>
        <div style={{ background: c.bgHero, borderRadius: 32, padding: isMobile ? '2rem 1.25rem' : '3rem', color: '#fff', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1.4fr', gap: '2rem', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: isMobile ? '1.5rem' : '2.25rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.25 }}>세 단계면<br />대화를 시작해요</h2>
            <button style={{ ...btnInk, marginTop: '1.5rem' }} onClick={() => navigate('/register')}>무료로 시작하기 <ArrowRight size={18} /></button>
          </div>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
            {STEPS.map((s) => (
              <li key={s.num} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem 1.25rem', borderRadius: 20, background: 'rgba(255,255,255,0.08)' }}>
                <b style={{ width: 36, height: 36, borderRadius: '50%', background: c.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{s.num}</b>
                <span><strong style={{ display: 'block', fontSize: '1rem' }}>{s.title}</strong><span style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)' }}>{s.desc}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer style={{ borderTop: `1px solid ${c.border}`, padding: isMobile ? '1.5rem 1rem' : '2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <span style={{ fontWeight: 900, fontSize: '1.125rem', letterSpacing: '-0.04em', color: c.textPrimary }}>persona</span>
          <span style={{ fontSize: '0.8125rem', color: c.textMuted }}>포트폴리오 프로젝트 · AI 답변은 Groq · Cerebras 모델이 만들어요</span>
        </div>
      </footer>
    </div>
  )
}
