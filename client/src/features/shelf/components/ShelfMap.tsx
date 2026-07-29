import type { Shelf } from '../types'
import { drawerDimsRem } from '../lib/shelfDims'
import { shelfLetter } from '../lib/labels'
import { ShelfMiniature } from './ShelfMiniature'

// 俯瞰マップの描画スケール。全棚に共通の倍率をかけることで、
// 同じ行列数でも「大」「特大」の差がマスの大きさとして見えるようにする。
const PX_PER_REM = 9 // rem → px の基準
const MAP_MAX_H = 300 // 一番大きい棚の高さ(px)
const MAP_MAX_W = 260 // 一番大きい棚の幅(px)
const MIN_CELL = 4 // 小さすぎて潰れないための下限

interface Props {
  shelves: Shelf[]
  matchedDrawerIds: Set<string>
  showPhotos: boolean // ミニチュアに写真を表示するか（5.1）
  onOpen: (shelfId: string) => void
}

export function ShelfMap({ shelves, matchedDrawerIds, showPhotos, onOpen }: Props) {
  // 全棚の中で一番大きくなる高さ・幅(rem)を求め、上限に収まる共通倍率を決める
  let maxHRem = 0
  let maxWRem = 0
  for (const s of shelves) {
    const { w, h } = drawerDimsRem(s)
    maxHRem = Math.max(maxHRem, s.rows * h)
    maxWRem = Math.max(maxWRem, s.cols * w)
  }
  const scale = Math.min(
    1,
    maxHRem ? MAP_MAX_H / (maxHRem * PX_PER_REM) : 1,
    maxWRem ? MAP_MAX_W / (maxWRem * PX_PER_REM) : 1,
  )

  return (
    <div className="shelf-map">
      {shelves.map((shelf, i) => {
        const { w, h } = drawerDimsRem(shelf)
        return (
          <ShelfMiniature
            key={shelf.id}
            shelf={shelf}
            letter={shelfLetter(i)}
            cellW={Math.max(MIN_CELL, w * PX_PER_REM * scale)}
            cellH={Math.max(MIN_CELL, h * PX_PER_REM * scale)}
            matchedDrawerIds={matchedDrawerIds}
            showPhotos={showPhotos}
            onOpen={onOpen}
          />
        )
      })}
    </div>
  )
}
