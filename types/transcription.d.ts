export interface WhisperSegment {
  id: number
  seek: number
  start: number
  end: number
  text: string
  tokens: number[]
  temperature: number
  avg_logprob: number
  compression_ratio: number
  no_speech_prob: number
}

export interface WhisperResult {
  text: string
  segments: WhisperSegment[]
  language: string
}

export interface TranscriptionOptions {
  model?: 'tiny' | 'tiny.en' | 'base' | 'base.en' | 'small' | 'small.en' | 'medium' | 'medium.en' | 'large'
  language?: string
  task?: 'transcribe' | 'translate'
  outputFormat?: 'txt' | 'srt' | 'vtt' | 'json' | 'tsv' | 'all'
}

export interface TranscriptionResponse {
  success: boolean
  transcription?: WhisperResult
  error?: string
  processingTime?: number
}

export interface ModelInfo {
  value: string
  label: string
  size: string
  speed: string
  quality: string
  recommended: boolean
}
