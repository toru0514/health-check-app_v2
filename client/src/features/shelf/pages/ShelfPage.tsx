import { useEffect, useMemo, useRef, useState } from 'react'
import './ShelfPage.css'
import { Spinner } from '../../../components/Spinner'
import { useStore } from '../store/useStore'
import { ApiRepo } from '../store/apiRepo'
import { searchShelves } from '../lib/search'
import { downloadJson } from '../lib/download'
import { drawerLabel, drawerSeq, shelfLetter } from '../lib/labels'
import {
  addCustomColumn,
  deleteColumn,
  renameColumn,
  restoreBuiltin,
  visibleTextColumns,
  type TextColumn,
} from '../lib/columns'
import { mergeDrawers, mergeNeedsConfirm, splitDrawer, type Rect } from '../lib/grid'
import { SearchBar } from '../components/SearchBar'
import { ShelfGrid } from '../components/ShelfGrid'
import { ShelfTable } from '../components/ShelfTable'
import { ShelfMap } from '../components/ShelfMap'
import { DrawerView } from '../components/DrawerView'
import { DrawerModal } from '../components/DrawerModal'
import { ShelfEditor } from '../components/ShelfEditor'

const repo = new ApiRepo()

export function ShelfPage() {
  const store = useStore(repo)
  const [query, setQuery] = useState('')
  const [selectedShelfId, setSelectedShelfId] = useState<string | null>(null)
  const [selectedDrawerId, setSelectedDrawerId] = useState<string | null>(null)
  const [viewDrawerId, setViewDrawerId] = useState<string | null>(null)
  const [openDrawerId, setOpenDrawerId] = useState<string | null>(null)
  const [editShelfId, setEditShelfId] = useState<string | null>(null)
  // 区画を編集モード（俯瞰グリッドで引き出しを結合・分割, 5.18）
  const [mergeMode, setMergeMode] = useState(false)
  // 俯瞰マップで写真を表示するか（UI設定。棚データとは別に端末へ保持）
  const [mapShowPhotos, setMapShowPhotos] = useState<boolean>(
    () => localStorage.getItem('pk.mapShowPhotos') !== '0',
  )
  useEffect(() => {
    localStorage.setItem('pk.mapShowPhotos', mapShowPhotos ? '1' : '0')
  }, [mapShowPhotos])
  const fileRef = useRef<HTMLInputElement>(null)

  const result = useMemo(
    () => searchShelves(store.shelves, query),
    [store.shelves, query],
  )

  const selectedIndex =
    selectedShelfId != null
      ? store.shelves.findIndex((s) => s.id === selectedShelfId)
      : -1
  const selectedShelf = selectedIndex >= 0 ? store.shelves[selectedIndex] : null
  const selectedLetter = selectedIndex >= 0 ? shelfLetter(selectedIndex) : ''

  // 同じ引き出しをもう一度指定したら選択解除（トグル）
  const toggleDrawer = (id: string) =>
    setSelectedDrawerId((cur) => (cur === id ? null : id))

  async function onExport() {
    downloadJson('parts-keeper.json', store.exportJson())
  }

  async function onImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    if (!window.confirm('現在のデータを全置換します。よろしいですか？')) return
    try {
      await store.importJson(text)
    } catch (err) {
      window.alert(`インポート失敗: ${(err as Error).message}`)
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="pk-root">
      <div className="app">
        <header className="app-header">
          <h1>棚管理</h1>
          {store.loaded && (
            <>
              <SearchBar
                query={query}
                matchCount={result.matchCount}
                onChange={setQuery}
              />
              <div className="io">
                <button type="button" onClick={onExport}>エクスポート</button>
                <button type="button" onClick={() => fileRef.current?.click()}>インポート</button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  hidden
                  onChange={onImportFile}
                />
              </div>
            </>
          )}
        </header>

        {/* 読み込めていないときは編集させない（保存されず消えてしまうため） */}
        {store.loadError ? (
          <p role="alert">{store.loadError}</p>
        ) : !store.loaded ? (
          <Spinner size="page" />
        ) : (
          <>
            {store.saveError && <p role="alert" className="save-error">{store.saveError}</p>}

            <main>
              {selectedShelf ? (
                <section className="shelf-detail">
                  <button
                    type="button"
                    className="back"
                    onClick={() => {
                      setSelectedShelfId(null)
                      setSelectedDrawerId(null)
                      setMergeMode(false)
                    }}
                  >
                    ← 棚マップに戻る
                  </button>
                  <div className="shelf-head">
                    <h2>
                      <span className="shelf-letter">{selectedLetter}</span>
                      {selectedShelf.name || '(無名の棚)'}
                    </h2>
                    <button type="button" onClick={() => setEditShelfId(selectedShelf.id)}>
                      編集
                    </button>
                  </div>
                  <div className="shelf-workspace">
                    <div className="shelf-grid-pane">
                      <div className="grid-toolbar">
                        <button
                          type="button"
                          className={`merge-toggle${mergeMode ? ' on' : ''}`}
                          aria-pressed={mergeMode}
                          onClick={() => {
                            setMergeMode((v) => !v)
                            setSelectedDrawerId(null)
                          }}
                        >
                          区画を編集: {mergeMode ? 'オン' : 'オフ'}
                        </button>
                        {mergeMode && (
                          <span className="grid-hint">
                            マスをまたいでドラッグで結合・結合済みをクリックで分割
                          </span>
                        )}
                      </div>
                      <ShelfGrid
                        shelf={selectedShelf}
                        letter={selectedLetter}
                        matchedDrawerIds={result.matchedDrawerIds}
                        selectedDrawerId={selectedDrawerId}
                        onOpenDrawer={setViewDrawerId}
                        onSelectDrawer={toggleDrawer}
                        dnd={{ onSwapDrawers: store.swapDrawers, onMovePart: store.movePart }}
                        mergeMode={mergeMode}
                        onMerge={(rect: Rect) => {
                          if (
                            mergeNeedsConfirm(selectedShelf, rect) &&
                            !window.confirm(
                              '結合するマスに中身があります。ひとつの引き出しにまとめます。続けますか？',
                            )
                          )
                            return
                          store.transformShelf(selectedShelf.id, (s) => mergeDrawers(s, rect))
                        }}
                        onSplit={(drawerId) =>
                          store.transformShelf(selectedShelf.id, (s) =>
                            splitDrawer(s, drawerId),
                          )
                        }
                      />
                    </div>
                    <div className="shelf-table-wrap">
                      <ShelfTable
                        shelf={selectedShelf}
                        letter={selectedLetter}
                        matchedDrawerIds={result.matchedDrawerIds}
                        selectedDrawerId={selectedDrawerId}
                        onSelectDrawer={toggleDrawer}
                        dnd={{ onSwapDrawers: store.swapDrawers, onMovePart: store.movePart }}
                        onRenameDrawer={store.setDrawerName}
                        onAddPart={store.addPart}
                        onUpdatePart={store.updatePart}
                        onRemovePart={store.removePart}
                        onOpenDrawer={setOpenDrawerId}
                        onAddColumn={() =>
                          store.transformShelf(selectedShelf.id, addCustomColumn)
                        }
                        onRestoreColumn={(key) =>
                          store.transformShelf(selectedShelf.id, (s) =>
                            restoreBuiltin(s, key),
                          )
                        }
                        onRenameColumn={(col: TextColumn, name) =>
                          store.transformShelf(selectedShelf.id, (s) =>
                            renameColumn(s, col, name),
                          )
                        }
                        onDeleteColumn={(col: TextColumn) => {
                          // カスタム列は値も消えるので確認
                          if (col.kind === 'custom') {
                            const hasData = selectedShelf.drawers.some((d) =>
                              d.parts.some((p) => p.custom?.[col.id]),
                            )
                            if (
                              hasData &&
                              !window.confirm('この列の入力内容も削除されます。続けますか？')
                            )
                              return
                          }
                          store.transformShelf(selectedShelf.id, (s) =>
                            deleteColumn(s, col),
                          )
                        }}
                      />
                    </div>
                  </div>
                </section>
              ) : (
                <>
                  {store.shelves.length === 0 ? (
                    <p>棚がありません。「棚を追加」から始めましょう。</p>
                  ) : (
                    <>
                      <div className="map-toolbar">
                        <p className="map-hint">
                          実際の並びに合わせた俯瞰マップ。棚をクリックすると中身を確認できます。
                        </p>
                        <button
                          type="button"
                          className={`photo-toggle${mapShowPhotos ? ' on' : ''}`}
                          aria-pressed={mapShowPhotos}
                          title="ミニチュアの写真表示を切り替え"
                          onClick={() => setMapShowPhotos((v) => !v)}
                        >
                          写真表示: {mapShowPhotos ? 'オン' : 'オフ'}
                        </button>
                      </div>
                      <ShelfMap
                        shelves={store.shelves}
                        matchedDrawerIds={result.matchedDrawerIds}
                        showPhotos={mapShowPhotos}
                        onOpen={(id) => {
                          setSelectedShelfId(id)
                          setSelectedDrawerId(null)
                          setMergeMode(false)
                        }}
                      />
                    </>
                  )}
                  <button
                    type="button"
                    className="add-shelf"
                    onClick={() => setSelectedShelfId(store.addShelf('新しい棚', 3, 3))}
                  >
                    + 棚を追加
                  </button>
                </>
              )}
            </main>

            {viewDrawerId && selectedShelf && (() => {
              const drawer = selectedShelf.drawers.find((d) => d.id === viewDrawerId)
              if (!drawer) return null
              return (
                <DrawerView
                  drawer={drawer}
                  title={drawerLabel(selectedLetter, drawerSeq(selectedShelf, drawer))}
                  columns={visibleTextColumns(selectedShelf)}
                  onClose={() => setViewDrawerId(null)}
                />
              )
            })()}

            {openDrawerId && (
              <DrawerModal
                shelves={store.shelves}
                drawerId={openDrawerId}
                onUpdatePart={(pid, v) => store.updatePart(openDrawerId, pid, v)}
                onRemovePart={(pid) => store.removePart(openDrawerId, pid)}
                onMovePart={(pid, target) => store.movePart(pid, openDrawerId, target)}
                onClose={() => setOpenDrawerId(null)}
              />
            )}

            {editShelfId && (
              <div className="modal-backdrop" onClick={() => setEditShelfId(null)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                  <ShelfEditor
                    shelf={store.shelves.find((s) => s.id === editShelfId)!}
                    onSave={(patch) => {
                      store.updateShelf(editShelfId, patch)
                      setEditShelfId(null)
                    }}
                    onDelete={() => {
                      if (window.confirm('この棚を削除しますか？')) {
                        store.removeShelf(editShelfId)
                        if (selectedShelfId === editShelfId) setSelectedShelfId(null)
                        setEditShelfId(null)
                      }
                    }}
                    onClose={() => setEditShelfId(null)}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
