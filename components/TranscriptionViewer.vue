<template>
  <v-card elevation="2">
    <v-card-title class="d-flex align-center justify-space-between">
      <div class="d-flex align-center">
        <v-icon icon="mdi-text-box" class="mr-2"></v-icon>
        Transcription Result
      </div>
      <v-chip color="success" size="small" prepend-icon="mdi-check-circle">
        {{ segmentCount }} segments
      </v-chip>
    </v-card-title>

    <v-card-text>
      <!-- Full Text -->
      <div class="mb-4">
        <div class="d-flex justify-space-between align-center mb-2">
          <h3 class="text-h6">Full Text</h3>
          <v-btn-group density="compact" variant="outlined">
            <v-btn
              size="small"
              prepend-icon="mdi-content-copy"
              @click="copyText"
            >
              Copy
            </v-btn>
            <v-btn
              size="small"
              prepend-icon="mdi-download"
              @click="downloadTxt"
            >
              TXT
            </v-btn>
          </v-btn-group>
        </div>

        <v-textarea
          :model-value="transcription.text"
          variant="outlined"
          rows="8"
          readonly
          auto-grow
        ></v-textarea>
      </div>

      <!-- Segments with Timestamps -->
      <v-expansion-panels v-if="transcription.segments?.length">
        <v-expansion-panel>
          <v-expansion-panel-title>
            <div class="d-flex align-center">
              <v-icon icon="mdi-timeline-text" class="mr-2"></v-icon>
              Segments with Timestamps
              <v-spacer></v-spacer>
              <v-btn-group density="compact" variant="text" size="small" class="mr-2">
                <v-btn @click.stop="downloadSrt" prepend-icon="mdi-download">
                  SRT
                </v-btn>
                <v-btn @click.stop="downloadVtt" prepend-icon="mdi-download">
                  VTT
                </v-btn>
                <v-btn @click.stop="downloadJson" prepend-icon="mdi-download">
                  JSON
                </v-btn>
              </v-btn-group>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-list>
              <v-list-item
                v-for="(segment, index) in transcription.segments"
                :key="segment.id"
                class="segment-item"
              >
                <template v-slot:prepend>
                  <v-chip size="small" color="primary">{{ index + 1 }}</v-chip>
                </template>
                <v-list-item-title>{{ segment.text }}</v-list-item-title>
                <v-list-item-subtitle>
                  <v-icon icon="mdi-clock-outline" size="small"></v-icon>
                  {{ formatTime(segment.start) }} → {{ formatTime(segment.end) }}
                  <v-chip size="x-small" class="ml-2" v-if="segment.no_speech_prob < 0.5">
                    {{ ((1 - segment.no_speech_prob) * 100).toFixed(0) }}% confidence
                  </v-chip>
                </v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

      <!-- Metadata -->
      <v-card variant="tonal" class="mt-4" v-if="transcription.language">
        <v-card-text>
          <div class="d-flex align-center">
            <v-icon icon="mdi-information" class="mr-2"></v-icon>
            <span class="text-body-2">
              Detected Language: <strong>{{ transcription.language.toUpperCase() }}</strong>
              <span v-if="processingTime" class="ml-4">
                Processing Time: <strong>{{ processingTime }}s</strong>
              </span>
            </span>
          </div>
        </v-card-text>
      </v-card>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { WhisperResult } from '~/types/transcription'

const props = defineProps<{
  transcription: WhisperResult
  processingTime?: number
}>()

const segmentCount = computed(() => props.transcription.segments?.length || 0)

const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 1000)
  return `${minutes}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`
}

const copyText = async () => {
  await navigator.clipboard.writeText(props.transcription.text)
  alert('Text copied to clipboard!')
}

const downloadTxt = () => {
  downloadFile(props.transcription.text, 'transcription.txt', 'text/plain')
}

const downloadSrt = () => {
  const srt = generateSRT(props.transcription.segments)
  downloadFile(srt, 'transcription.srt', 'text/plain')
}

const downloadVtt = () => {
  const vtt = generateVTT(props.transcription.segments)
  downloadFile(vtt, 'transcription.vtt', 'text/vtt')
}

const downloadJson = () => {
  const json = JSON.stringify(props.transcription, null, 2)
  downloadFile(json, 'transcription.json', 'application/json')
}

const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const generateSRT = (segments: WhisperResult['segments']): string => {
  return segments.map((seg, index) => {
    const start = formatSRTTime(seg.start)
    const end = formatSRTTime(seg.end)
    return `${index + 1}\n${start} --> ${end}\n${seg.text.trim()}\n`
  }).join('\n')
}

const generateVTT = (segments: WhisperResult['segments']): string => {
  const header = 'WEBVTT\n\n'
  const content = segments.map((seg) => {
    const start = formatVTTTime(seg.start)
    const end = formatVTTTime(seg.end)
    return `${start} --> ${end}\n${seg.text.trim()}\n`
  }).join('\n')
  return header + content
}

const formatSRTTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 1000)
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(ms, 3)}`
}

const formatVTTTime = (seconds: number): string => {
  return formatSRTTime(seconds).replace(',', '.')
}

const pad = (num: number, size: number = 2): string => {
  return num.toString().padStart(size, '0')
}
</script>

<style scoped>
.segment-item {
  border-bottom: 1px solid rgba(var(--v-border-color), 0.12);
}

.segment-item:last-child {
  border-bottom: none;
}
</style>
