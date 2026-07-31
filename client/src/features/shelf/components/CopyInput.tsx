import { useEffect, useRef, useState } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
}

// navigator.clipboard もセキュアコンテキスト（HTTPS または localhost）限定のため、
// ラズパイ運用（http://<IP>:3100）では使えない。その場合は execCommand で代替する。
async function writeToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const active = document.activeElement as HTMLElement | null
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  active?.focus() // 選択のためにフォーカスを奪うので入力欄へ戻す
  if (!ok) throw new Error('コピーできませんでした')
}

// テーブル用の入力欄。値があるときホバーでコピーボタンが出る。
export function CopyInput({ value, onChange }: Props) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    if (!value) return
    try {
      await writeToClipboard(value)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1200)
    } catch {
      // クリップボードが使えない環境では何もしない
    }
  }

  return (
    <div className="copy-input">
      <input value={value} onChange={(e) => onChange(e.target.value)} />
      <button
        type="button"
        className={`copy-btn${copied ? ' copied' : ''}`}
        title={copied ? 'コピーしました' : 'コピー'}
        disabled={!value}
        onClick={copy}
      >
        {copied ? '✓' : '⧉'}
      </button>
    </div>
  )
}
