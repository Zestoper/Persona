import { useTheme } from '../context/ThemeContext'

// 색 토큰: 밝은 모드는 오프화이트 + 잉크 · 어두운 모드는 따뜻한 검정 · 포인트는 ACCENT 하나
export const ACCENT = '#2b4cff'
export const ACCENT_HOVER = '#1f3be0'

export function useThemeColors() {
  const { isDark } = useTheme()
  return {
    isDark,
    accent: isDark ? '#6f86ff' : ACCENT,
    bgPage:     isDark ? '#18171c' : '#f5f5f2',
    bgCard:     isDark ? '#232229' : '#ffffff',
    bgSoft:     isDark ? '#2a2830' : '#efefeb',
    bgSofter:   isDark ? '#1d1c21' : '#f5f5f2',
    bgInput:    isDark ? '#232229' : '#ffffff',
    bgNavbar:   isDark ? '#18171c' : '#f5f5f2',
    bgHero:     isDark ? '#232229' : '#141414',
    textPrimary:   isDark ? '#f3f2f5' : '#141414',
    textSecondary: isDark ? '#b9b6c0' : '#55554f',
    textMuted:     isDark ? '#77737f' : '#9a9a95',
    textLabel:     isDark ? '#d6d3dc' : '#33332f',
    border:        isDark ? '#2f2d36' : '#ebebe6',
    borderStrong:  isDark ? '#3a3842' : '#deded8',
    borderNav:     isDark ? '#232229' : '#ebebe6',
    borderHover:   isDark ? '#4d5fd9' : '#c3ccff',
    shadowCard:    isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 2px rgba(20,20,20,0.04)',
    shadowHover:   isDark ? '0 10px 28px rgba(0,0,0,0.45)' : '0 10px 28px rgba(20,20,20,0.08)',
  }
}
