// crypto.randomUUID はセキュアコンテキスト（HTTPS または localhost）でしか使えない。
// ラズパイ運用では http://<IP>:3100 でアクセスするため、そこでは undefined になる。
// getRandomValues は非セキュアコンテキストでも使えるので、そちらで v4 UUID を作る。
export function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()

  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40 // バージョン4
  bytes[8] = (bytes[8] & 0x3f) | 0x80 // バリアント
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-')
}
