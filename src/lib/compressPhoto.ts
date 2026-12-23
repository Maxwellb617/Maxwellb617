// Redraw a photo so the saved JPEG has no EXIF, including location.
// The long edge is capped, and the file is compressed for the local log.

const MAX_EDGE = 1280
const QUALITY = 0.72

export interface CompressedPhoto {
  blob: Blob
  width: number
  height: number
}

function fit(width: number, height: number): { width: number; height: number } {
  const edge = Math.max(width, height)
  if (edge <= MAX_EDGE) return { width, height }
  const scale = MAX_EDGE / edge
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('The photo could not be read.'))
    }
    image.src = url
  })
}

export async function compressPhoto(file: File): Promise<CompressedPhoto> {
  const image = await loadImage(file)
  const size = fit(image.naturalWidth || image.width, image.naturalHeight || image.height)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The photo could not be drawn.')
  context.drawImage(image, 0, 0, size.width, size.height)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (!result) reject(new Error('The photo could not be saved.'))
        else resolve(result)
      },
      'image/jpeg',
      QUALITY,
    )
  })

  return { blob, width: size.width, height: size.height }
}
