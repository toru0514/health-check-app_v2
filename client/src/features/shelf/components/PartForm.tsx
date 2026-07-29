import { useState } from 'react'
import { PART_UNITS, type Part, type PartUnit } from '../types'
import { fileToResizedDataUrl } from '../lib/image'

interface Props {
  initial?: Part
  onSubmit: (values: Omit<Part, 'id'>) => void
  onCancel: () => void
}

export function PartForm({ initial, onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [model, setModel] = useState(initial?.model ?? '')
  const [partNumber, setPartNumber] = useState(initial?.partNumber ?? '')
  const [quantity, setQuantity] = useState(initial?.quantity ?? 0)
  const [unit, setUnit] = useState<PartUnit>(initial?.unit ?? '個')
  const [memo, setMemo] = useState(initial?.memo ?? '')
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(
    initial?.imageDataUrl ?? null,
  )

  async function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setImageDataUrl(await fileToResizedDataUrl(file))
  }

  // カスタム列の値はこのフォームでは編集しないが、保持して引き継ぐ
  const custom = initial?.custom ?? {}

  function submit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({ name, model, partNumber, quantity, unit, memo, imageDataUrl, custom })
  }

  return (
    <form onSubmit={submit} className="part-form">
      <label>名前<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>型式<input value={model} onChange={(e) => setModel(e.target.value)} /></label>
      <label>品番<input value={partNumber} onChange={(e) => setPartNumber(e.target.value)} /></label>
      <label>数量
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value) || 0)}
        />
      </label>
      <label>単位
        <select value={unit} onChange={(e) => setUnit(e.target.value as PartUnit)}>
          {PART_UNITS.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </label>
      <label>メモ<textarea value={memo} onChange={(e) => setMemo(e.target.value)} /></label>
      <label>写真<input type="file" accept="image/*" onChange={onPickImage} /></label>
      {imageDataUrl && <img src={imageDataUrl} alt="プレビュー" width={80} />}
      <div className="actions">
        <button type="submit">保存</button>
        <button type="button" onClick={onCancel}>キャンセル</button>
      </div>
    </form>
  )
}
