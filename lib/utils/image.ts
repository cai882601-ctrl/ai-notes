/**
 * Image utilities for client-side processing
 */

export interface CompressOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number
  type?: 'image/jpeg' | 'image/webp' | 'image/png'
}

const DEFAULT_OPTIONS: CompressOptions = {
  maxWidth: 1920,
  maxHeight: 1080,
  quality: 0.85,
  type: 'image/webp',
}

/**
 * Compress an image file using Canvas API
 * Returns the compressed file, or original if compression fails or isn't beneficial
 */
export async function compressImage(
  file: File,
  options: CompressOptions = {}
): Promise<File> {
  const opts = { ...DEFAULT_OPTIONS, ...options }

  // Skip compression for small files (< 100KB) or GIFs (to preserve animation)
  if (file.size < 100 * 1024 || file.type === 'image/gif') {
    return file
  }

  return new Promise((resolve) => {
    const img = new Image()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    img.onload = () => {
      // Calculate new dimensions while maintaining aspect ratio
      let { width, height } = img
      const maxW = opts.maxWidth!
      const maxH = opts.maxHeight!

      if (width > maxW || height > maxH) {
        const ratio = Math.min(maxW / width, maxH / height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }

      canvas.width = width
      canvas.height = height

      if (!ctx) {
        resolve(file)
        return
      }

      // Draw image with white background (for transparency)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)

      // Convert to blob
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file)
            return
          }

          // Only use compressed version if it's actually smaller
          if (blob.size >= file.size) {
            resolve(file)
            return
          }

          // Create new file with compressed data
          const ext = opts.type === 'image/webp' ? 'webp' : opts.type === 'image/jpeg' ? 'jpg' : 'png'
          const compressedFile = new File(
            [blob],
            file.name.replace(/\.[^.]+$/, `.${ext}`),
            { type: opts.type }
          )

          resolve(compressedFile)
        },
        opts.type,
        opts.quality
      )
    }

    img.onerror = () => {
      resolve(file)
    }

    // Load image from file
    img.src = URL.createObjectURL(file)
  })
}

/**
 * Create a tiny placeholder image (blur hash style)
 * Returns a small base64 image for instant preview
 */
export async function createThumbnail(
  file: File,
  size: number = 20
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    img.onload = () => {
      const ratio = img.width / img.height
      canvas.width = size
      canvas.height = Math.round(size / ratio)

      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.5))
      } else {
        resolve('')
      }

      URL.revokeObjectURL(img.src)
    }

    img.onerror = () => {
      resolve('')
      URL.revokeObjectURL(img.src)
    }

    img.src = URL.createObjectURL(file)
  })
}

/**
 * Get image dimensions from a file
 */
export async function getImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      resolve({ width: img.width, height: img.height })
      URL.revokeObjectURL(img.src)
    }

    img.onerror = () => {
      reject(new Error('Failed to load image'))
      URL.revokeObjectURL(img.src)
    }

    img.src = URL.createObjectURL(file)
  })
}
