<template>
  <v-card elevation="2">
    <v-card-title class="d-flex align-center">
      <v-icon icon="mdi-upload" class="mr-2"></v-icon>
      Upload Audio File
    </v-card-title>
    <v-card-text>
      <div
        class="drop-zone"
        :class="{ 'drop-zone-active': isDragging, 'drop-zone-disabled': loading }"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="handleDrop"
        @click="!loading && $refs.fileInput?.click()"
      >
        <v-icon
          :icon="loading ? 'mdi-loading' : 'mdi-cloud-upload'"
          size="64"
          :class="{ 'rotating': loading }"
          color="primary"
        ></v-icon>

        <p class="text-h6 mt-4">
          {{ loading ? 'Processing...' : 'Drag & drop audio file or click to browse' }}
        </p>

        <p class="text-caption text-medium-emphasis">
          Supports: WAV, MP3, M4A, FLAC, OGG, MP4 (Max 100MB)
        </p>

        <v-chip
          v-if="selectedFile"
          class="mt-2"
          color="primary"
          prepend-icon="mdi-file-music"
          closable
          @click:close="clearFile"
        >
          {{ selectedFile.name }} ({{ formatFileSize(selectedFile.size) }})
        </v-chip>
      </div>

      <input
        ref="fileInput"
        type="file"
        accept="audio/*,video/*"
        style="display: none"
        @change="handleFileInput"
        :disabled="loading"
      />
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  fileSelected: [file: File]
}>()

const props = defineProps<{
  loading?: boolean
}>()

const isDragging = ref(false)
const selectedFile = ref<File | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const handleDrop = (e: DragEvent) => {
  isDragging.value = false

  if (props.loading) return

  const files = e.dataTransfer?.files
  if (files && files[0]) {
    selectFile(files[0])
  }
}

const handleFileInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    selectFile(target.files[0])
  }
}

const selectFile = (file: File) => {
  selectedFile.value = file
  emit('fileSelected', file)
}

const clearFile = () => {
  selectedFile.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}
</script>

<style scoped>
.drop-zone {
  border: 2px dashed rgb(var(--v-theme-primary));
  border-radius: 8px;
  padding: 60px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: rgba(var(--v-theme-surface), 0.5);
}

.drop-zone:hover:not(.drop-zone-disabled) {
  background-color: rgba(var(--v-theme-primary), 0.1);
  border-color: rgb(var(--v-theme-primary));
  transform: scale(1.01);
}

.drop-zone-active {
  background-color: rgba(var(--v-theme-primary), 0.15);
  border-color: rgb(var(--v-theme-primary));
  transform: scale(1.02);
}

.drop-zone-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.rotating {
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
