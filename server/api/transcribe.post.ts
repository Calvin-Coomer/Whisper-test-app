import formidable from 'formidable'
import * as fs from 'fs'
import { transcribeAudio } from '../utils/whisper'
import { cleanupFiles, validateAudioFile, getFileSizeMB } from '../utils/fileHandler'
import type { TranscriptionResponse } from '~/types/transcription'

export default defineEventHandler(async (event): Promise<TranscriptionResponse> => {
  const startTime = Date.now()

  try {
    // Parse form data
    const form = formidable({
      maxFileSize: 100 * 1024 * 1024, // 100MB
      keepExtensions: true,
      uploadDir: './server/uploads',
      multiples: false
    })

    const [fields, files] = await new Promise<[formidable.Fields, formidable.Files]>((resolve, reject) => {
      form.parse(event.node.req, (err, fields, files) => {
        if (err) {
          reject(err)
        } else {
          resolve([fields, files])
        }
      })
    })

    // Get uploaded file
    const audioFiles = files.audio
    if (!audioFiles || audioFiles.length === 0) {
      return {
        success: false,
        error: 'No audio file provided'
      }
    }

    const audioFile = Array.isArray(audioFiles) ? audioFiles[0] : audioFiles

    // Validate file
    const validation = validateAudioFile(audioFile.originalFilename || '', audioFile.size)
    if (!validation.valid) {
      // Cleanup invalid file
      if (fs.existsSync(audioFile.filepath)) {
        fs.unlinkSync(audioFile.filepath)
      }
      return {
        success: false,
        error: validation.error
      }
    }

    console.log(`[API] Processing file: ${audioFile.originalFilename} (${getFileSizeMB(audioFile.size)}MB)`)

    // Get options from form fields
    const model = (Array.isArray(fields.model) ? fields.model[0] : fields.model) || 'small'
    const language = (Array.isArray(fields.language) ? fields.language[0] : fields.language) || 'en'
    const task = (Array.isArray(fields.task) ? fields.task[0] : fields.task) || 'transcribe'

    console.log(`[API] Options: model=${model}, language=${language}, task=${task}`)

    // Transcribe audio
    const result = await transcribeAudio(audioFile.filepath, {
      model: model as any,
      language,
      task: task as any,
      outputFormat: 'json'
    })

    // Cleanup uploaded file and outputs
    cleanupFiles(audioFile.filepath)

    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2)
    console.log(`[API] Total processing time: ${processingTime}s`)

    return {
      success: true,
      transcription: result,
      processingTime: parseFloat(processingTime)
    }

  } catch (error: any) {
    console.error('[API] Transcription error:', error)

    return {
      success: false,
      error: error.message || 'Transcription failed'
    }
  }
})
