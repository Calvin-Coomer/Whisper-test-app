import * as fs from 'fs'
import * as path from 'path'
import { v4 as uuidv4 } from 'uuid'

const UPLOAD_DIR = path.join(process.cwd(), 'server', 'uploads')

/**
 * Ensure upload directory exists
 */
export function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    console.log(`[FileHandler] Created upload directory: ${UPLOAD_DIR}`)
  }
}

/**
 * Save uploaded file with unique name
 */
export function saveUploadedFile(file: Buffer, originalName: string): string {
  ensureUploadDir()

  const ext = path.extname(originalName)
  const filename = `${uuidv4()}${ext}`
  const filepath = path.join(UPLOAD_DIR, filename)

  fs.writeFileSync(filepath, file)
  console.log(`[FileHandler] Saved file: ${filepath}`)

  return filepath
}

/**
 * Delete file and associated outputs
 */
export function cleanupFiles(filepath: string): void {
  try {
    const dir = path.dirname(filepath)
    const baseName = path.basename(filepath, path.extname(filepath))

    // Delete original file
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath)
      console.log(`[FileHandler] Deleted: ${filepath}`)
    }

    // Delete associated output files (json, txt, srt, vtt, etc.)
    const extensions = ['.json', '.txt', '.srt', '.vtt', '.tsv']
    extensions.forEach(ext => {
      const outputFile = path.join(dir, `${baseName}${ext}`)
      if (fs.existsSync(outputFile)) {
        fs.unlinkSync(outputFile)
        console.log(`[FileHandler] Deleted: ${outputFile}`)
      }
    })
  } catch (error: any) {
    console.error(`[FileHandler] Cleanup error:`, error.message)
  }
}

/**
 * Validate audio file
 */
export function validateAudioFile(filename: string, fileSize: number): { valid: boolean; error?: string } {
  const allowedExtensions = ['.wav', '.mp3', '.m4a', '.flac', '.ogg', '.mp4', '.avi', '.mov', '.webm']
  const maxSize = 100 * 1024 * 1024 // 100MB

  const ext = path.extname(filename).toLowerCase()

  if (!allowedExtensions.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${allowedExtensions.join(', ')}`
    }
  }

  if (fileSize > maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size: 100MB`
    }
  }

  return { valid: true }
}

/**
 * Get file size in MB
 */
export function getFileSizeMB(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2)
}
