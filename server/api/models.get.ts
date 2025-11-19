import { getAvailableModels } from '../utils/whisper'

export default defineEventHandler(() => {
  return {
    success: true,
    models: getAvailableModels()
  }
})
