import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useIsMobile } from '../hooks/useIsMobile'
import { useThemeColors } from '../hooks/useThemeColors'
import { useToast } from '../context/ToastContext'
import PersonaCard, { type PersonaCardData as Persona } from '../components/PersonaCard'
import { SkeletonCard } from '../components/Skeleton'
import { Heart, Search, SearchX, X } from 'lucide-react'
import MarketplaceHighlights from '../components/MarketplaceHighlights'

const POPULAR_TAGS = ['친구', '연인', '멘토', '캐릭터', '판타지', '학교', '직장', '힐링']

export default function MarketplacePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const c = useThemeColors()
  const { showToast } = useToast()

  const [personas, setPersonas] = useState<Persona[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [skip, setSkip] = useState(0)
  const LIMIT = 20
  const [sort, setSort] = useState<'popular' | 'latest'>('popular')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [favoritedIds, setFavoritedIds] = useState<Set<number>>(new Set())
  const [favoritePersonas, setFavoritePersonas] = useState<Persona[]>([])

  useEffect(() => {
    setIsLoading(true)
    setSkip(0)
    setHasMore(true)
    api.get('/personas/public', { params: { sort, search, tag: tagFilter, skip: 0, limit: LIMIT } })
      .then((res) => {
        setPersonas(res.data)
        setHasMore(res.data.length === LIMIT)
      })
      .finally(() => setIsLoading(false))
  }, [sort, search, tagFilter])

  const handleLoadMore = async () => {
    const nextSkip = skip + LIMIT
    setIsLoadingMore(true)
    try {
      const res = await api.get('/personas/public', { params: { sort, search, tag: tagFilter, skip: nextSkip, limit: LIMIT } })
      setPersonas((prev) => [...prev, ...res.data])
      setSkip(nextSkip)
      setHasMore(res.data.length === LIMIT)
    } finally {
      setIsLoadingMore(false)
    }
  }

  const refreshFavorites = () => {
    if (!user) { setFavoritedIds(new Set()); return }
    api.get('/favorites/ids').then((res) => setFavoritedIds(new Set(res.data.ids))).catch(() => {})
    api.get('/favorites').then((res) => setFavoritePersonas(res.data)).catch(() => {})
  }

  useEffect(() => { refreshFavorites() }, [user])

  useEffect(() => {
    window.addEventListener('focus', refreshFavorites)
    return () => window.removeEventListener('focus', refreshFavorites)
  }, [user])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearch(searchInput)
    setTagFilter('')
    setTagInput('')
    setShowFavoritesOnly(false)
  }

  const handleTagFilter = (tag: string) => {
    const next = tag === tagFilter ? '' : tag
    setTagFilter(next)
    setTagInput(next)
    setSearch('')
    setSearchInput('')
    setShowFavoritesOnly(false)
  }

  const handleTagSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const t = tagInput.trim()
    setTagFilter(t)
    setSearch('')
    setSearchInput('')
    setShowFavoritesOnly(false)
  }

  const handleChat = (personaId: number) => {
    navigate(`/persona/${personaId}`)
  }

  const handleToggleFavorite = async (personaId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) { showToast('로그인이 필요해요', 'info'); navigate('/login'); return }
    try {
      const res = await api.post(`/favorites/${personaId}`)
      if (res.data.is_favorited) {
        setFavoritedIds((prev) => new Set([...prev, personaId]))
        const persona = personas.find((p) => p.id === personaId)
        if (persona) setFavoritePersonas((prev) => [...prev, persona])
        showToast('즐겨찾기에 추가됐어요', 'success')
      } else {
        setFavoritedIds((prev) => { const s = new Set(prev); s.delete(personaId); return s })
        setFavoritePersonas((prev) => prev.filter((p) => p.id !== personaId))
        showToast('즐겨찾기에서 제거됐어요', 'info')
      }
    } catch {
      showToast('오류가 발생했어요', 'error')
    }
  }

  const displayedPersonas = showFavoritesOnly ? favoritePersonas : personas
  const showHighlights = !isLoading && !search && !tagFilter && !showFavoritesOnly && sort === 'popular' && personas.length > 0

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', background: c.bgPage, transition: 'background 0.2s ease' }}>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '1.25rem 1rem 0' : '1.75rem 2rem 0', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: isMobile ? '1.5rem' : '1.875rem', fontWeight: 900, color: c.textPrimary, letterSpacing: '-0.03em', margin: 0 }}>탐색</h1>
        <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: isMobile ? 0 : 'auto', width: isMobile ? '100%' : '340px', height: '44px', borderRadius: '999px', background: c.bgCard, padding: '0 0.375rem 0 1.125rem' }}>
          <Search size={16} color={c.textMuted} />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="캐릭터 이름 검색"
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontSize: '0.9375rem', color: c.textPrimary }}
          />
          <button type="submit" style={{ height: '34px', padding: '0 1rem', borderRadius: '999px', border: 'none', background: c.textPrimary, color: c.bgPage, fontWeight: 700, fontSize: '0.8125rem', cursor: 'pointer' }}>검색</button>
        </form>
      </div>

      {showHighlights && (
        <MarketplaceHighlights personas={personas} favoritedIds={favoritedIds} onOpen={handleChat} onToggleFavorite={handleToggleFavorite} />
      )}

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '1.25rem 1rem 3rem' : '2.5rem 2rem 4rem' }}>
        <h2 style={{ fontSize: isMobile ? '1.25rem' : '1.5rem', fontWeight: 900, color: c.textPrimary, margin: '0 0 1rem', letterSpacing: '-0.02em' }}>전체 캐릭터</h2>

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '0.5rem' }}>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => handleTagFilter(tag)}
                style={{
                  padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.8125rem', fontWeight: 600,
                  border: 'none', cursor: 'pointer',
                  background: tagFilter === tag ? c.textPrimary : c.bgCard,
                  color: tagFilter === tag ? c.bgPage : c.textSecondary,
                }}
              >
                #{tag}
              </button>
            ))}
          </div>
          <form onSubmit={handleTagSearch} style={{ display: 'flex', gap: '0.375rem', maxWidth: '320px' }}>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="태그 직접 검색 (예: 힐링, MBTI)"
              style={{
                flex: 1, padding: '0.375rem 0.75rem', borderRadius: '999px', fontSize: '0.8125rem',
                border: `1.5px solid ${tagFilter && !POPULAR_TAGS.includes(tagFilter) ? '#2b4cff' : c.borderStrong}`,
                outline: 'none', background: c.bgInput, color: c.textPrimary,
              }}
              onFocus={(e) => e.target.style.borderColor = '#2b4cff'}
              onBlur={(e) => e.target.style.borderColor = tagFilter && !POPULAR_TAGS.includes(tagFilter) ? '#2b4cff' : c.borderStrong}
            />
            <button
              type="submit"
              style={{
                padding: '0.375rem 0.75rem', borderRadius: '999px', fontSize: '0.8125rem', fontWeight: 600,
                border: 'none', cursor: 'pointer',
                background: '#2b4cff', color: 'white',
              }}
            >
              검색
            </button>
            {tagFilter && (
              <button
                type="button"
                onClick={() => { setTagFilter(''); setTagInput('') }}
                style={{
                  padding: '0.375rem 0.625rem', borderRadius: '999px', fontSize: '0.8125rem',
                  border: `1.5px solid ${c.borderStrong}`, cursor: 'pointer',
                  background: c.bgCard, color: c.textMuted,
                  display: 'inline-flex', alignItems: 'center',
                }}
                aria-label="태그 필터 해제"
              >
                <X size={14} />
              </button>
            )}
          </form>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '0.375rem' }}>
            {(['popular', 'latest'] as const).map((s) => (
              <button
                key={s}
                onClick={() => { setSort(s); setShowFavoritesOnly(false) }}
                style={{
                  padding: '0.375rem 0.875rem', borderRadius: '999px', fontSize: '0.8125rem', fontWeight: 600,
                  border: 'none', cursor: 'pointer',
                  background: sort === s && !showFavoritesOnly ? c.textPrimary : c.bgCard,
                  color: sort === s && !showFavoritesOnly ? c.bgPage : c.textSecondary,
                }}
              >
                {s === 'popular' ? '인기순' : '최신순'}
              </button>
            ))}
            {user && (
              <button
                onClick={() => setShowFavoritesOnly((p) => !p)}
                style={{
                  padding: '0.375rem 0.875rem', borderRadius: '999px', fontSize: '0.8125rem', fontWeight: 600,
                  border: 'none', cursor: 'pointer',
                  background: showFavoritesOnly ? '#fef3c7' : c.bgSoft,
                  color: showFavoritesOnly ? '#d97706' : c.textSecondary,
                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                }}
              >
                <Heart size={14} fill={showFavoritesOnly ? 'currentColor' : 'none'} /> 즐겨찾기
              </button>
            )}
          </div>
          {!isLoading && (
            <span style={{ fontSize: '0.8125rem', color: c.textMuted }}>
              {tagFilter ? `#${tagFilter} ` : search ? `"${search}" ` : showFavoritesOnly ? '즐겨찾기 ' : ''}
              {displayedPersonas.length}개
            </span>
          )}
        </div>

        {isLoading && (
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fill, minmax(210px, 1fr))', gap: isMobile ? '0.75rem' : '1.25rem' }}>
            {[...Array(8)].map((_, i) => <SkeletonCard key={i} c={c} />)}
          </div>
        )}

        {!isLoading && displayedPersonas.length === 0 && (
          <div style={{ textAlign: 'center', padding: '5rem 1rem' }}>
            <div style={{ width: '64px', height: '64px', background: c.bgSoft, borderRadius: '50%', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {showFavoritesOnly ? <Heart size={26} color={c.textMuted} strokeWidth={1.75} /> : <SearchX size={26} color={c.textMuted} strokeWidth={1.75} />}
            </div>
            <p style={{ color: c.textSecondary, marginBottom: '1.5rem' }}>
              {showFavoritesOnly ? '즐겨찾기한 캐릭터가 없어요' : tagFilter ? `#${tagFilter} 태그의 캐릭터가 없어요` : search ? `"${search}"에 해당하는 캐릭터가 없어요` : '아직 공개된 캐릭터가 없어요'}
            </p>
            {!search && !tagFilter && !showFavoritesOnly && (
              <button
                onClick={() => navigate('/create')}
                style={{ background: '#2b4cff', color: 'white', border: 'none', borderRadius: '12px', padding: '0.75rem 2rem', fontSize: '0.9375rem', fontWeight: 600, cursor: 'pointer' }}
              >
                첫 번째로 만들기
              </button>
            )}
          </div>
        )}

        {!isLoading && displayedPersonas.length > 0 && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fill, minmax(210px, 1fr))', gap: isMobile ? '0.75rem' : '1.25rem' }}>
              {displayedPersonas.map((persona) => (
                <PersonaCard
                  key={persona.id}
                  persona={persona}
                  isFavorited={favoritedIds.has(persona.id)}
                  onClick={() => handleChat(persona.id)}
                  onToggleFavorite={(e) => handleToggleFavorite(persona.id, e)}
                  c={c}
                />
              ))}
            </div>

            {!showFavoritesOnly && hasMore && (
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  style={{ padding: '0.75rem 2.5rem', borderRadius: '12px', border: `1.5px solid ${c.borderStrong}`, background: c.bgCard, color: c.textSecondary, cursor: isLoadingMore ? 'default' : 'pointer', fontSize: '0.9375rem', fontWeight: 600 }}
                >
                  {isLoadingMore ? '불러오는 중...' : '더 보기'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
