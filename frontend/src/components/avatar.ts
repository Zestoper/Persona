// 아바타 배경 톤 (이름으로 하나를 고른다)
export const AVATAR_TONES = [
  '#ffd9cf', '#d6e4ff', '#d7f0e2', '#ece1ff', '#fff0c2', '#ffd6e8',
  '#cdeff3', '#e6f2c9', '#dfe3ea', '#ffe2c6', '#e3dcff', '#d2ecff',
]

export function avatarTone(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return AVATAR_TONES[h % AVATAR_TONES.length]
}

// 업로드 이미지가 없는 캐릭터는 이름을 시드로 일러스트를 만든다 (만들기 화면 기본 스타일과 같은 lorelei)
// 외부 API를 부르지 않고 브라우저에서 만든다 · 생성기는 처음 필요할 때 따로 불러와 첫 화면 용량을 줄인다
const cache = new Map<string, string>()
let loader: Promise<(seed: string) => string> | null = null

function loadGenerator() {
  loader ??= Promise.all([import('@dicebear/core'), import('@dicebear/lorelei')]).then(([core, lorelei]) =>
    (seed: string) => core.createAvatar(lorelei, { seed, backgroundColor: ['transparent'] }).toDataUri(),
  )
  return loader
}

export function cachedAvatar(name: string) {
  return cache.get(name) ?? null
}

export async function generatedAvatar(name: string) {
  const hit = cache.get(name)
  if (hit) return hit
  const make = await loadGenerator()
  const uri = make(name)
  cache.set(name, uri)
  return uri
}

export function resolveAvatarSrc(avatarUrl: string | null | undefined) {
  if (!avatarUrl) return null
  return /^(https?:|blob:|data:)/.test(avatarUrl) ? avatarUrl : `${import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8000'}${avatarUrl}`
}

