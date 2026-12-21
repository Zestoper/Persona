import { useThemeColors } from '../hooks/useThemeColors'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  borderRadius?: string
  style?: React.CSSProperties
}

export function Skeleton({ width = '100%', height = '1rem', borderRadius = '6px', style }: SkeletonProps) {
  const c = useThemeColors()
  return (
    <div style={{
      width, height, borderRadius,
      background: c.bgSoft,
      animation: 'skeleton-pulse 1.5s ease-in-out infinite',
      ...style,
    }} />
  )
}

export function SkeletonCard({ c }: { c: ReturnType<typeof useThemeColors> }) {
  const block = (h: string, w: string, r = '6px') => (
    <div style={{ height: h, width: w, borderRadius: r, background: c.bgSoft, animation: 'skeleton-pulse 1.5s ease-in-out infinite' }} />
  )
  return (
    <div style={{ background: c.bgCard, borderRadius: '24px', padding: '0.75rem 0.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      <div style={{ aspectRatio: '1 / 1', borderRadius: '18px', background: c.bgSoft, animation: 'skeleton-pulse 1.5s ease-in-out infinite' }} />
      <div style={{ padding: '0.25rem 0.375rem 0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {block('1rem', '60%')}
        {block('0.75rem', '40%')}
        {block('0.75rem', '90%')}
      </div>
      <style>{`@keyframes skeleton-pulse { 0%,100% { opacity:1 } 50% { opacity:0.45 } }`}</style>
    </div>
  )
}

export function SkeletonRow({ c }: { c: ReturnType<typeof useThemeColors> }) {
  return (
    <div style={{ background: c.bgCard, borderRadius: '14px', padding: '1.125rem 1.25rem', border: `1px solid ${c.border}`, display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0, background: c.bgSoft, animation: 'skeleton-pulse 1.5s ease-in-out infinite' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
        <div style={{ height: '0.875rem', width: '45%', borderRadius: '6px', background: c.bgSoft, animation: 'skeleton-pulse 1.5s ease-in-out infinite' }} />
        <div style={{ height: '0.75rem', width: '65%', borderRadius: '6px', background: c.bgSoft, animation: 'skeleton-pulse 1.5s ease-in-out infinite' }} />
      </div>
      <style>{`@keyframes skeleton-pulse { 0%,100% { opacity:1 } 50% { opacity:0.45 } }`}</style>
    </div>
  )
}
