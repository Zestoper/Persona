import { useEffect, useState } from 'react'
import { avatarTone, cachedAvatar, generatedAvatar, resolveAvatarSrc } from './avatar'

interface Props {
  name: string
  avatarUrl?: string | null
  size?: number | string
  radius?: string
}

export default function PersonaAvatar({ name, avatarUrl, size = 44, radius = '12px' }: Props) {
  const uploaded = resolveAvatarSrc(avatarUrl)
  const [generated, setGenerated] = useState<{ name: string; uri: string } | null>(null)

  useEffect(() => {
    if (uploaded || cachedAvatar(name)) return
    let alive = true
    generatedAvatar(name).then((uri) => { if (alive) setGenerated({ name, uri }) }).catch(() => {})
    return () => { alive = false }
  }, [uploaded, name])

  const src = uploaded ?? cachedAvatar(name) ?? (generated?.name === name ? generated.uri : null)
  const box: React.CSSProperties = {
    // 숫자면 정사각형 크기 · '100%' 같은 문자열이면 부모 폭에 맞춘 정사각형
    width: size, height: typeof size === 'number' ? size : 'auto', aspectRatio: '1 / 1',
    borderRadius: radius, flexShrink: 0, display: 'block', objectFit: 'cover', background: avatarTone(name),
  }

  // 그림을 만드는 동안은 같은 톤의 빈 칸을 보여준다
  if (!src) return <div role="img" aria-label={name} style={box} />
  return <img src={src} alt={name} style={box} />
}
