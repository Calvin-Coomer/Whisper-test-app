<template>
  <v-app>
    <!-- App Bar -->
    <v-app-bar color="primary" elevation="2">
      <template v-slot:prepend>
        <v-icon icon="mdi-microphone-message" size="large"></v-icon>
      </template>

      <v-app-bar-title>
        Whisper Transcription
      </v-app-bar-title>

      <template v-slot:append>
        <v-btn
          icon="mdi-github"
          href="https://github.com/openai/whisper"
          target="_blank"
          variant="text"
        ></v-btn>

        <v-btn
          :icon="theme.global.current.value.dark ? 'mdi-white-balance-sunny' : 'mdi-weather-night'"
          @click="toggleTheme"
          variant="text"
        ></v-btn>
      </template>
    </v-app-bar>

    <!-- Main Content -->
    <v-main>
      <v-container fluid class="pa-6">
        <v-row>
          <!-- Header -->
          <v-col cols="12">
            <v-alert
              type="info"
              variant="tonal"
              closable
              v-model="showInfo"
              class="mb-4"
            >
              <v-alert-title>Welcome to Whisper Transcription!</v-alert-title>
              This app uses OpenAI's Whisper model running locally on your machine.
              Upload an audio file, select your preferred model, and get accurate transcriptions
              with timestamps. All processing happens locally - your audio never leaves your device.
            </v-alert>
          </v-col>

          <!-- Model Selector -->
          <v-col cols="12">
            <ModelSelector
              v-model="selectedModel"
              v-model:language="selectedLanguage"
              v-model:task="selectedTask"
            />
          </v-col>

          <!-- Audio Uploader -->
          <v-col cols="12">
            <AudioUploader
              :loading="isProcessing"
              @file-selected="handleFileSelected"
            />
          </v-col>

          <!-- Progress Indicator -->
          <v-col cols="12" v-if="isProcessing">
            <ProgressBar
              status="Transcribing Audio"
              message="This may take a few minutes depending on the audio length and selected model..."
            />
          </v-col>

          <!-- Error Message -->
          <v-col cols="12" v-if="error">
            <v-alert
              type="error"
              variant="tonal"
              closable
              v-model="showError"
            >
              <v-alert-title>Transcription Failed</v-alert-title>
              {{ error }}
            </v-alert>
          </v-col>

          <!-- Transcription Result -->
          <v-col cols="12" v-if="transcription">
            <TranscriptionViewer
              :transcription="transcription"
              :processing-time="processingTime"
            />
          </v-col>

          <!-- Empty State -->
          <v-col cols="12" v-if="!transcription && !isProcessing && !error">
            <v-card variant="tonal" class="text-center pa-8">
              <v-icon icon="mdi-upload" size="64" color="primary"></v-icon>
              <h2 class="text-h5 mt-4">Ready to Transcribe</h2>
              <p class="text-body-1 text-medium-emphasis mt-2">
                Select a model above and upload an audio file to get started
              </p>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>

    <!-- Footer -->
    <v-footer app class="bg-surface-variant">
      <v-container>
        <div class="d-flex justify-space-between align-center">
          <div class="text-caption text-medium-emphasis">
            Powered by OpenAI Whisper • Running locally on your machine
          </div>
          <div class="text-caption">
            <v-chip size="small" variant="tonal" prepend-icon="mdi-lock">
              100% Private
            </v-chip>
          </div>
        </div>
      </v-container>
    </v-footer>

    <!-- Snackbar for notifications -->
    <v-snackbar
      v-model="showSnackbar"
      :color="snackbarColor"
      :timeout="3000"
    >
      {{ snackbarMessage }}
      <template v-slot:actions>
        <v-btn
          variant="text"
          @click="showSnackbar = false"
        >
          Close
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup lang="ts">
import { useTheme } from 'vuetify'
import type { WhisperResult } from '~/types/transcription'

const theme = useTheme()
const showInfo = ref(true)
const showError = ref(true)

// Model settings
const selectedModel = ref('small')
const selectedLanguage = ref('en')
const selectedTask = ref('transcribe')

// State
const isProcessing = ref(false)
const transcription = ref<WhisperResult | null>(null)
const processingTime = ref<number | undefined>(undefined)
const error = ref<string | null>(null)

// Snackbar
const showSnackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')

const toggleTheme = () => {
  theme.global.name.value = theme.global.current.value.dark ? 'light' : 'dark'
}

const showNotification = (message: string, color: string = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  showSnackbar.value = true
}

const handleFileSelected = async (file: File) => {
  console.log('File selected:', file.name, file.size)

  // Reset state
  transcription.value = null
  error.value = null
  showError.value = true
  isProcessing.value = true

  try {
    // Create form data
    const formData = new FormData()
    formData.append('audio', file)
    formData.append('model', selectedModel.value)
    formData.append('language', selectedLanguage.value)
    formData.append('task', selectedTask.value)

    console.log('Sending transcription request...')
    console.log('Model:', selectedModel.value)
    console.log('Language:', selectedLanguage.value)
    console.log('Task:', selectedTask.value)

    // Send to API
    const response = await $fetch('/api/transcribe', {
      method: 'POST',
      body: formData
    })

    console.log('Response received:', response)

    if (response.success && response.transcription) {
      transcription.value = response.transcription
      processingTime.value = response.processingTime
      showNotification(`Transcription completed in ${response.processingTime}s!`, 'success')
    } else {
      error.value = response.error || 'Unknown error occurred'
      showNotification('Transcription failed', 'error')
    }

  } catch (err: any) {
    console.error('Transcription error:', err)
    error.value = err.message || 'Failed to transcribe audio'
    showNotification('Transcription failed', 'error')
  } finally {
    isProcessing.value = false
  }
}

// Set page title
useHead({
  title: 'Whisper Transcription - Local AI Speech-to-Text',
  meta: [
    {
      name: 'description',
      content: 'Convert audio to text using OpenAI Whisper running locally on your machine'
    }
  ]
})
</script>

<style scoped>
.v-app-bar-title {
  cursor: default;
}
</style>
