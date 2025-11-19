import { exec } from 'child_process'
import { promisify } from 'util'
import * as fs from 'fs'
import * as path from 'path'
import type { WhisperResult, TranscriptionOptions } from '~/types/transcription'

const execAsync = promisify(exec)

// Path to Python virtual environment
const PYTHON_PATH = '/home/calvin/IdeaProjects/temp/whisper-env/bin/python'
const WHISPER_CLI = '/home/calvin/IdeaProjects/temp/whisper-env/bin/whisper'

/**
 * Transcribe audio file using Whisper
 */
export async function transcribeAudio(
  audioPath: string,
  options: TranscriptionOptions = {}
): Promise<WhisperResult> {
  const {
    model = 'small',
    language = 'en',
    task = 'transcribe',
    outputFormat = 'json'
  } = options

  // Validate audio file exists
  if (!fs.existsSync(audioPath)) {
    throw new Error(`Audio file not found: ${audioPath}`)
  }

  // Create output directory
  const outputDir = path.dirname(audioPath)
  const baseName = path.basename(audioPath, path.extname(audioPath))

  // Build whisper command
  const cmdParts = [
    WHISPER_CLI,
    `"${audioPath}"`,
    `--model ${model}`
  ]

  // Only add language parameter if not auto-detect
  if (language && language !== 'auto') {
    cmdParts.push(`--language ${language}`)
  }

  cmdParts.push(
    `--task ${task}`,
    `--output_format ${outputFormat}`,
    `--output_dir "${outputDir}"`
  )

  const cmd = cmdParts.join(' ')

  console.log(`[Whisper] Running command: ${cmd}`)
  console.log(`[Whisper] Using model: ${model}`)
  console.log(`[Whisper] Language: ${language === 'auto' ? 'Auto-detect' : language}`)

  try {
    const startTime = Date.now()

    // Execute whisper command
    const { stdout, stderr } = await execAsync(cmd, {
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
      timeout: 30 * 60 * 1000 // 30 minute timeout
    })

    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2)
    console.log(`[Whisper] Processing completed in ${processingTime}s`)

    if (stderr) {
      console.log(`[Whisper] Stderr:`, stderr)
    }

    // Read JSON output
    const jsonPath = path.join(outputDir, `${baseName}.json`)

    if (!fs.existsSync(jsonPath)) {
      throw new Error(`Whisper output file not found: ${jsonPath}`)
    }

    const result = JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as WhisperResult

    console.log(`[Whisper] Transcription successful. Text length: ${result.text.length} characters`)

    return result

  } catch (error: any) {
    console.error(`[Whisper] Error:`, error.message)

    if (error.code === 'ETIMEDOUT') {
      throw new Error('Transcription timed out. The audio file may be too long.')
    }

    throw new Error(`Transcription failed: ${error.message}`)
  }
}

/**
 * Get available Whisper models
 */
export function getAvailableModels() {
  return [
    {
      value: 'tiny',
      label: 'Tiny (Multilingual)',
      size: '75MB',
      speed: 'Very Fast',
      quality: 'Good',
      recommended: false
    },
    {
      value: 'tiny.en',
      label: 'Tiny (English)',
      size: '75MB',
      speed: 'Very Fast',
      quality: 'Good',
      recommended: false
    },
    {
      value: 'base',
      label: 'Base (Multilingual)',
      size: '142MB',
      speed: 'Fast',
      quality: 'Better',
      recommended: false
    },
    {
      value: 'base.en',
      label: 'Base (English)',
      size: '142MB',
      speed: 'Fast',
      quality: 'Better',
      recommended: false
    },
    {
      value: 'small',
      label: 'Small (Multilingual)',
      size: '466MB',
      speed: 'Medium',
      quality: 'High',
      recommended: true
    },
    {
      value: 'small.en',
      label: 'Small (English)',
      size: '466MB',
      speed: 'Medium',
      quality: 'High',
      recommended: false
    },
    {
      value: 'medium',
      label: 'Medium (Multilingual)',
      size: '1.5GB',
      speed: 'Slow',
      quality: 'Very High',
      recommended: false
    },
    {
      value: 'medium.en',
      label: 'Medium (English)',
      size: '1.5GB',
      speed: 'Slow',
      quality: 'Very High',
      recommended: false
    },
    {
      value: 'large',
      label: 'Large (Multilingual)',
      size: '2.9GB',
      speed: 'Very Slow',
      quality: 'Highest',
      recommended: false
    },
    {
      value: 'large-v1',
      label: 'Large V1 (Multilingual)',
      size: '2.9GB',
      speed: 'Very Slow',
      quality: 'Highest',
      recommended: false
    },
    {
      value: 'large-v2',
      label: 'Large V2 (Multilingual)',
      size: '2.9GB',
      speed: 'Very Slow',
      quality: 'Highest',
      recommended: false
    },
    {
      value: 'large-v3',
      label: 'Large V3 (Multilingual)',
      size: '2.9GB',
      speed: 'Very Slow',
      quality: 'Highest',
      recommended: false
    }
  ]
}

/**
 * Check if Whisper is installed and accessible
 */
export async function checkWhisperInstallation(): Promise<boolean> {
  try {
    const { stdout } = await execAsync(`${WHISPER_CLI} --help`)
    return stdout.includes('whisper')
  } catch (error) {
    console.error('[Whisper] Installation check failed:', error)
    return false
  }
}

/**
 * Export transcription to different formats
 */
export async function exportTranscription(
  result: WhisperResult,
  format: 'txt' | 'srt' | 'vtt'
): Promise<string> {
  switch (format) {
    case 'txt':
      return result.text

    case 'srt':
      return generateSRT(result.segments)

    case 'vtt':
      return generateVTT(result.segments)

    default:
      throw new Error(`Unsupported format: ${format}`)
  }
}

/**
 * Generate SRT subtitle format
 */
function generateSRT(segments: WhisperResult['segments']): string {
  return segments.map((seg, index) => {
    const start = formatSRTTime(seg.start)
    const end = formatSRTTime(seg.end)
    return `${index + 1}\n${start} --> ${end}\n${seg.text.trim()}\n`
  }).join('\n')
}

/**
 * Generate WebVTT subtitle format
 */
function generateVTT(segments: WhisperResult['segments']): string {
  const header = 'WEBVTT\n\n'
  const content = segments.map((seg) => {
    const start = formatVTTTime(seg.start)
    const end = formatVTTTime(seg.end)
    return `${start} --> ${end}\n${seg.text.trim()}\n`
  }).join('\n')
  return header + content
}

/**
 * Format time for SRT (HH:MM:SS,mmm)
 */
function formatSRTTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 1000)

  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(ms, 3)}`
}

/**
 * Format time for VTT (HH:MM:SS.mmm)
 */
function formatVTTTime(seconds: number): string {
  return formatSRTTime(seconds).replace(',', '.')
}

/**
 * Pad number with zeros
 */
function pad(num: number, size: number = 2): string {
  return num.toString().padStart(size, '0')
}
