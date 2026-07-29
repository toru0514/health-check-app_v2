import axios from 'axios'
import type { Shelf } from '../types'
import {
  deserialize,
  normalizeShelves,
  serialize,
  type StorageRepository,
} from './repository'

const API = process.env.REACT_APP_API_URL

function message(e: unknown): string {
  const err = e as {
    response?: { data?: { error?: string } }
    message?: string
  }
  return err?.response?.data?.error ?? err?.message ?? String(e)
}

// 棚データを MongoDB（サーバの /api/shelves）に永続化するリポジトリ。
// 保存は棚一覧まるごとの全置換（ローカル保存版と同じ粒度）。
export class ApiRepo implements StorageRepository {
  async load(): Promise<Shelf[]> {
    try {
      const res = await axios.get<Shelf[]>(`${API}/api/shelves`)
      return normalizeShelves(Array.isArray(res.data) ? res.data : [])
    } catch (e) {
      throw new Error(`棚データの読み込みに失敗しました: ${message(e)}`)
    }
  }

  async save(shelves: Shelf[]): Promise<void> {
    try {
      await axios.put(`${API}/api/shelves`, { shelves })
    } catch (e) {
      throw new Error(`保存に失敗しました: ${message(e)}`)
    }
  }

  async export(): Promise<string> {
    return serialize(await this.load())
  }

  async import(json: string): Promise<Shelf[]> {
    const shelves = deserialize(json) // 不正なら例外
    await this.save(shelves) // 全置換
    return shelves
  }
}
