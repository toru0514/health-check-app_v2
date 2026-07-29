import { useCallback, useEffect, useRef, useState } from 'react'
import type { DrawerShape, DrawerSize, Part, Shelf } from '../types'
import type { StorageRepository } from './repository'
import { serialize } from './repository'
import { createPart, createShelf, resizeShelf } from '../lib/factory'
import { movePart as movePartLogic, swapDrawers as swapDrawersLogic } from '../lib/moveParts'

const SAVE_DEBOUNCE_MS = 400

export function useStore(repo: StorageRepository) {
  const [shelves, setShelves] = useState<Shelf[]>([])
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    repo
      .load()
      .then((s) => {
        setShelves(s)
        setLoaded(true)
      })
      // 読み込めていない状態では保存もできない（編集が消えるため画面側で止める）
      .catch((e) => setLoadError(String(e?.message ?? e)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // shelves 変更時にデバウンス保存（初回 load 完了後のみ）
  useEffect(() => {
    if (!loaded) return
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      repo
        .save(shelves)
        .then(() => setSaveError(null))
        .catch((e) => setSaveError(String(e?.message ?? e)))
    }, SAVE_DEBOUNCE_MS)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shelves, loaded])

  const addShelf = useCallback((name: string, rows: number, cols: number) => {
    const shelf = createShelf(name, rows, cols)
    setShelves((prev) => [...prev, shelf])
    return shelf.id
  }, [])

  const removeShelf = useCallback((shelfId: string) => {
    setShelves((prev) => prev.filter((s) => s.id !== shelfId))
  }, [])

  const updateShelf = useCallback(
    (
      shelfId: string,
      patch: {
        name?: string
        rows?: number
        cols?: number
        drawerSize?: DrawerSize
        drawerShape?: DrawerShape
        customW?: number
        customH?: number
      },
    ) => {
      setShelves((prev) =>
        prev.map((s) => {
          if (s.id !== shelfId) return s
          let next = patch.name !== undefined ? { ...s, name: patch.name } : s
          if (patch.drawerSize !== undefined) {
            next = { ...next, drawerSize: patch.drawerSize }
          }
          if (patch.drawerShape !== undefined) {
            next = { ...next, drawerShape: patch.drawerShape }
          }
          if (patch.customW !== undefined) {
            next = { ...next, customW: patch.customW }
          }
          if (patch.customH !== undefined) {
            next = { ...next, customH: patch.customH }
          }
          const rows = patch.rows ?? next.rows
          const cols = patch.cols ?? next.cols
          if (rows !== next.rows || cols !== next.cols) {
            next = resizeShelf(next, rows, cols)
          }
          return next
        }),
      )
    },
    [],
  )

  // 棚を純粋関数で置き換える（列設定の編集などに使う）
  const transformShelf = useCallback(
    (shelfId: string, fn: (shelf: Shelf) => Shelf) => {
      setShelves((prev) => prev.map((s) => (s.id === shelfId ? fn(s) : s)))
    },
    [],
  )

  const setDrawerName = useCallback((drawerId: string, name: string) => {
    setShelves((prev) =>
      prev.map((s) => ({
        ...s,
        drawers: s.drawers.map((d) =>
          d.id === drawerId ? { ...d, name } : d,
        ),
      })),
    )
  }, [])

  const mapDrawer = (
    drawerId: string,
    fn: (parts: Part[]) => Part[],
  ) =>
    setShelves((prev) =>
      prev.map((s) => ({
        ...s,
        drawers: s.drawers.map((d) =>
          d.id === drawerId ? { ...d, parts: fn(d.parts) } : d,
        ),
      })),
    )

  const addPart = useCallback((drawerId: string, init: Partial<Part>) => {
    mapDrawer(drawerId, (parts) => [...parts, createPart(init)])
  }, [])

  const updatePart = useCallback(
    (drawerId: string, partId: string, patch: Partial<Part>) => {
      mapDrawer(drawerId, (parts) =>
        parts.map((p) => (p.id === partId ? { ...p, ...patch } : p)),
      )
    },
    [],
  )

  const removePart = useCallback((drawerId: string, partId: string) => {
    mapDrawer(drawerId, (parts) => parts.filter((p) => p.id !== partId))
  }, [])

  const movePart = useCallback(
    (partId: string, fromDrawerId: string, toDrawerId: string) => {
      setShelves((prev) => movePartLogic(prev, partId, fromDrawerId, toDrawerId))
    },
    [],
  )

  const swapDrawers = useCallback((aId: string, bId: string) => {
    setShelves((prev) => swapDrawersLogic(prev, aId, bId))
  }, [])

  const replaceAll = useCallback((next: Shelf[]) => setShelves(next), [])

  const exportJson = useCallback(() => serialize(shelves), [shelves])

  const importJson = useCallback(async (json: string) => {
    const next = await repo.import(json)
    setShelves(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    shelves,
    loaded,
    loadError,
    saveError,
    addShelf,
    removeShelf,
    updateShelf,
    transformShelf,
    setDrawerName,
    addPart,
    updatePart,
    removePart,
    movePart,
    swapDrawers,
    replaceAll,
    exportJson,
    importJson,
  }
}
