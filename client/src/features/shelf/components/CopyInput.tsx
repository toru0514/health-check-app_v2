import { useEffect, useRef, useState } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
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
      await navigator.clipboard.writeText(value)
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
