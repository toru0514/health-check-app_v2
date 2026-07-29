export function downloadJson(filename: string, json: string): void {
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  // DOM に追加してからクリックしないと、ブラウザによっては download 属性が
  // 無視され blob URL へ遷移してしまう（保存されない）。
  document.body.appendChild(a)
  a.click()
  a.remove()
  // ダウンロード開始前に revoke すると失敗するので次のタックで解放する。
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
