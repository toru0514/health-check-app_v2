import type { DrawerSize, Shelf } from '../types'

interface Props {
  shelf: Shelf
  letter: string // 追加順の棚ラベル（A, B, C ...）
  cellW: number // 俯瞰マップで描くマスの幅(px)。ShelfMap が全棚共通スケールで算出
  cellH: number // 俯瞰マップで描くマスの高さ(px)
  matchedDrawerIds: Set<string>
  showPhotos: boolean // ミニチュアに写真を表示するか（5.1）
  onOpen: (shelfId: string) => void
}

const SIZE_LABEL: Record<DrawerSize, string> = {
  sm: '小',
  md: '中',
  lg: '大',
  xl: '特大',
  custom: 'カスタム',
}

export function ShelfMiniature({
  shelf,
  letter,
  cellW,
  cellH,
  matchedDrawerIds,
  showPhotos,
  onOpen,
}: Props) {
  const hasMatch = shelf.drawers.some((d) => matchedDrawerIds.has(d.id))

  return (
    <button
      type="button"
      className={`shelf-mini${hasMatch ? ' has-match' : ''}`}
      onClick={() => onOpen(shelf.id)}
      title={`${letter}. ${shelf.name || '(無名の棚)'} — ${shelf.rows}×${shelf.cols}`}
    >
      <div className="shelf-mini-frame">
        <div
          className="shelf-mini-grid"
          style={{
            gridTemplateColumns: `repeat(${shelf.cols}, ${cellW}px)`,
            gridTemplateRows: `repeat(${shelf.rows}, ${cellH}px)`,
          }}
        >
          {shelf.drawers.map((drawer) => {
            const filled = drawer.parts.length > 0
            const matched = matchedDrawerIds.has(drawer.id)
            const photo = showPhotos
              ? drawer.parts.find((p) => p.imageDataUrl)?.imageDataUrl ?? null
              : null
            const cls =
              'shelf-mini-cell' +
              (filled ? ' filled' : '') +
              (matched ? ' matched' : '') +
              (photo ? ' has-photo' : '')
            return (
              <div
                key={drawer.id}
                className={cls}
                style={{
                  gridColumn: `${drawer.col + 1} / span ${drawer.colSpan}`,
                  gridRow: `${drawer.row + 1} / span ${drawer.rowSpan}`,
                }}
              >
                {photo && <img className="shelf-mini-photo" src={photo} alt="" />}
              </div>
            )
          })}
        </div>
      </div>
      <div className="shelf-mini-label">
        <span className="shelf-letter">{letter}</span>
        {shelf.name || '(無名の棚)'}
      </div>
      <div className="shelf-mini-meta">
        {shelf.rows}×{shelf.cols}・{SIZE_LABEL[shelf.drawerSize]}
      </div>
    </button>
  )
}
