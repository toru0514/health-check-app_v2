import type { Drawer } from '../types'
import { partTextValue, type TextColumn } from '../lib/columns'

interface Props {
  drawer: Drawer
  title: string // 引き出しID（例: "A-5"）
  columns: TextColumn[]
  onClose: () => void
}

// クリックで開く読み取り専用の詳細ビュー。追加・編集は一覧テーブルから行う。
export function DrawerView({ drawer, title, columns, onClose }: Props) {
  // 先頭のテキスト列を部品名の見出しに使う
  const [titleCol, ...restCols] = columns
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>{drawer.name ? `${title}（${drawer.name}）の中身` : `${title} の中身`}</h2>
          <button type="button" onClick={onClose}>×</button>
        </header>

        {drawer.parts.length === 0 ? (
          <p className="empty-note">この引き出しは空です。一覧から部品を追加できます。</p>
        ) : (
          <ul className="part-view-list">
            {drawer.parts.map((part) => (
              <li key={part.id} className="part-view">
                {part.imageDataUrl ? (
                  <img
                    className="part-view-img"
                    src={part.imageDataUrl}
                    alt={part.name || ''}
                  />
                ) : (
                  <div className="part-view-img placeholder" aria-hidden>
                    🧩
                  </div>
                )}
                <div className="part-view-body">
                  <p className="part-view-name">
                    {(titleCol && partTextValue(part, titleCol)) || '(無名の部品)'}
                  </p>
                  <dl>
                    {restCols.map((col) => {
                      const v = partTextValue(part, col)
                      if (!v) return null
                      const key = col.kind === 'builtin' ? col.key : col.id
                      return (
                        <div className="dl-row" key={key}>
                          <dt>{col.label}</dt>
                          <dd>{v}</dd>
                        </div>
                      )
                    })}
                    <div className="dl-row">
                      <dt>数量</dt>
                      <dd>{part.quantity}{part.unit}</dd>
                    </div>
                    {part.memo && (
                      <div className="dl-row">
                        <dt>メモ</dt>
                        <dd className="memo">{part.memo}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
