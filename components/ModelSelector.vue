<template>
  <v-card elevation="2">
    <v-card-title class="d-flex align-center">
      <v-icon icon="mdi-brain" class="mr-2"></v-icon>
      Whisper Model Settings
    </v-card-title>
    <v-card-text>
      <v-row>
        <!-- Model Selection -->
        <v-col cols="12" md="6">
          <v-select
            v-model="internalModel"
            :items="models"
            item-title="label"
            item-value="value"
            label="Select Model"
            variant="outlined"
            prepend-inner-icon="mdi-robot"
            hint="Small is recommended for best balance"
            persistent-hint
          >
            <template v-slot:item="{ props, item }">
              <v-list-item v-bind="props">
                <template v-slot:prepend>
                  <v-icon
                    :icon="item.raw.recommended ? 'mdi-star' : 'mdi-circle-small'"
                    :color="item.raw.recommended ? 'warning' : 'default'"
                  ></v-icon>
                </template>
                <template v-slot:append>
                  <v-chip size="small" color="primary">{{ item.raw.size }}</v-chip>
                </template>
                <v-list-item-subtitle>
                  Speed: {{ item.raw.speed }} • Quality: {{ item.raw.quality }}
                </v-list-item-subtitle>
              </v-list-item>
            </template>
          </v-select>
        </v-col>

        <!-- Language Selection -->
        <v-col cols="12" md="3">
          <v-select
            v-model="internalLanguage"
            :items="languages"
            label="Language"
            variant="outlined"
            prepend-inner-icon="mdi-translate"
          ></v-select>
        </v-col>

        <!-- Task Selection -->
        <v-col cols="12" md="3">
          <v-select
            v-model="internalTask"
            :items="tasks"
            label="Task"
            variant="outlined"
            prepend-inner-icon="mdi-cog"
          ></v-select>
        </v-col>
      </v-row>

      <!-- Model Info Card -->
      <v-card variant="tonal" class="mt-2" v-if="selectedModelInfo">
        <v-card-text>
          <div class="d-flex align-center">
            <v-icon
              :icon="selectedModelInfo.recommended ? 'mdi-star' : 'mdi-information'"
              :color="selectedModelInfo.recommended ? 'warning' : 'info'"
              class="mr-2"
            ></v-icon>
            <div class="text-body-2">
              <strong>{{ selectedModelInfo.label }}</strong> -
              {{ selectedModelInfo.size }} •
              Speed: {{ selectedModelInfo.speed }} •
              Quality: {{ selectedModelInfo.quality }}
              <v-chip
                v-if="selectedModelInfo.recommended"
                size="x-small"
                color="warning"
                class="ml-2"
              >
                Recommended
              </v-chip>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { ModelInfo } from '~/types/transcription'

const props = defineProps<{
  modelValue?: string
  language?: string
  task?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:language': [value: string]
  'update:task': [value: string]
}>()

const models = ref<ModelInfo[]>([])
const internalModel = ref(props.modelValue || 'small')
const internalLanguage = ref(props.language || 'en')
const internalTask = ref(props.task || 'transcribe')

const languages = [
  { title: 'Auto Detect', value: 'auto' },
  { title: 'Afrikaans', value: 'af' },
  { title: 'English', value: 'en' },
  { title: 'Spanish', value: 'es' },
  { title: 'French', value: 'fr' },
  { title: 'German', value: 'de' },
  { title: 'Italian', value: 'it' },
  { title: 'Portuguese', value: 'pt' },
  { title: 'Dutch', value: 'nl' },
  { title: 'Polish', value: 'pl' },
  { title: 'Russian', value: 'ru' },
  { title: 'Japanese', value: 'ja' },
  { title: 'Chinese', value: 'zh' },
  { title: 'Korean', value: 'ko' },
]

const tasks = [
  { title: 'Transcribe', value: 'transcribe' },
  { title: 'Translate to English', value: 'translate' },
]

const selectedModelInfo = computed(() => {
  return models.value.find(m => m.value === internalModel.value)
})

// Watch for changes and emit
watch(internalModel, (value) => {
  emit('update:modelValue', value)
})

watch(internalLanguage, (value) => {
  emit('update:language', value)
})

watch(internalTask, (value) => {
  emit('update:task', value)
})

// Fetch available models on mount
onMounted(async () => {
  try {
    const response = await $fetch('/api/models')
    if (response.success) {
      models.value = response.models
    }
  } catch (error) {
    console.error('Failed to fetch models:', error)
    // Fallback models
    models.value = [
      { value: 'tiny', label: 'Tiny', size: '75MB', speed: 'Very Fast', quality: 'Good', recommended: false },
      { value: 'base', label: 'Base', size: '142MB', speed: 'Fast', quality: 'Better', recommended: false },
      { value: 'small', label: 'Small', size: '466MB', speed: 'Medium', quality: 'High', recommended: true },
      { value: 'medium', label: 'Medium', size: '1.5GB', speed: 'Slow', quality: 'Very High', recommended: false },
    ]
  }
})
</script>
