export interface Size {
  width: number
  height: number
}

// 最大辺が max を超えないように縮小（拡大はしない）。アスペクト比維持。
export function fitWithin(width: number, height: number, max: number): Size {
  const longest = Math.max(width, height)
  if (longest <= max) return { width, height }
  const scale = max / longest
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  }
}

const MAX_EDGE = 512
const JPEG_QUALITY = 0.8

// File → リサイズ済み JPEG dataURL。ブラウザ専用（Canvas/Image 使用）。
export async function fileToResizedDataUrl(file: File): Promise<string> {
  const dataUrl = await readFileAsDataUrl(file)
  const img = await loadImage(dataUrl)
  const { width, height } = fitWithin(img.width, img.height, MAX_EDGE)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl
  ctx.drawImage(img, 0, 0, width, height)
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY)
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
