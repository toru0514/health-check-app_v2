import { useState } from 'react'
import {
  CUSTOM_MAX,
  CUSTOM_MIN,
  type DrawerShape,
  type DrawerSize,
  type Shelf,
} from '../types'

const MIN = 1
const MAX = 20

const SIZE_OPTIONS: { value: DrawerSize; label: string }[] = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '中' },
  { value: 'lg', label: '大' },
  { value: 'xl', label: '特大' },
  { value: 'custom', label: 'カスタム' },
]

const SHAPE_OPTIONS: { value: DrawerShape; label: string }[] = [
  { value: 'square', label: '正方形' },
  { value: 'wide', label: '横長' },
]

interface Props {
  shelf: Shelf
  onSave: (patch: {
    name: string
    rows: number
    cols: number
    drawerSize: DrawerSize
    drawerShape: DrawerShape
    customW: number
    customH: number
  }) => void
  onDelete: () => void
  onClose: () => void
}

export function ShelfEditor({ shelf, onSave, onDelete, onClose }: Props) {
  const [name, setName] = useState(shelf.name)
  const [rows, setRows] = useState(shelf.rows)
  const [cols, setCols] = useState(shelf.cols)
  const [drawerSize, setDrawerSize] = useState<DrawerSize>(shelf.drawerSize)
  const [drawerShape, setDrawerShape] = useState<DrawerShape>(shelf.drawerShape)
  const [customW, setCustomW] = useState(shelf.customW)
  const [customH, setCustomH] = useState(shelf.customH)
  const [error, setError] = useState<string | null>(null)

  const isCustom = drawerSize === 'custom'

  function inRange(n: number) {
    return Number.isInteger(n) && n >= MIN && n <= MAX
  }

  function customInRange(n: number) {
    return Number.isFinite(n) && n >= CUSTOM_MIN && n <= CUSTOM_MAX
  }

  function save() {
    if (!inRange(rows) || !inRange(cols)) {
      setError(`行数・列数は ${MIN}〜${MAX} で指定してください`)
      return
    }
    if (isCustom && (!customInRange(customW) || !customInRange(customH))) {
      setError(`カスタムの幅・高さは ${CUSTOM_MIN}〜${CUSTOM_MAX} で指定してください`)
      return
    }
    // 中身のある引き出しが消える縮小は確認
    const willDrop = shelf.drawers.some(
      (d) => (d.row >= rows || d.col >= cols) && d.parts.length > 0,
    )
    if (willDrop && !window.confirm('中身のある引き出しが削除されます。続けますか？')) {
      return
    }
    onSave({ name, rows, cols, drawerSize, drawerShape, customW, customH })
  }

  return (
    <div className="shelf-editor">
      {error && <p role="alert">{error}</p>}
      <label>棚名<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>行数
        <input type="number" value={rows} onChange={(e) => setRows(Number(e.target.value))} />
      </label>
      <label>列数
        <input type="number" value={cols} onChange={(e) => setCols(Number(e.target.value))} />
      </label>
      <label>引き出しの大きさ
        <div className="size-choice">
          {SIZE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={drawerSize === opt.value ? 'selected' : ''}
              aria-pressed={drawerSize === opt.value}
              onClick={() => setDrawerSize(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </label>
      {isCustom ? (
        <>
          <p className="hint">
            トランクやコンテナなど、規定サイズに収まらないものをマス単位で指定できます。
          </p>
          <div className="custom-dims">
            <label>幅
              <input
                type="number"
                step={0.5}
                min={CUSTOM_MIN}
                max={CUSTOM_MAX}
                value={customW}
                onChange={(e) => setCustomW(Number(e.target.value))}
              />
            </label>
            <label>高さ
              <input
                type="number"
                step={0.5}
                min={CUSTOM_MIN}
                max={CUSTOM_MAX}
                value={customH}
                onChange={(e) => setCustomH(Number(e.target.value))}
              />
            </label>
          </div>
        </>
      ) : (
        <label>引き出しの形
          <div className="size-choice">
            {SHAPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={drawerShape === opt.value ? 'selected' : ''}
                aria-pressed={drawerShape === opt.value}
                onClick={() => setDrawerShape(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </label>
      )}
      <div className="actions">
        <button type="button" onClick={save}>保存</button>
        <button type="button" onClick={onClose}>キャンセル</button>
        <button type="button" className="danger" onClick={onDelete}>棚を削除</button>
      </div>
    </div>
  )
}
