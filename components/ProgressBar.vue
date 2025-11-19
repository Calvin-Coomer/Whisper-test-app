<template>
  <v-card elevation="2" color="primary" variant="tonal">
    <v-card-text>
      <div class="d-flex align-center mb-2">
        <v-icon icon="mdi-lightning-bolt" class="mr-2"></v-icon>
        <span class="text-h6">{{ status }}</span>
        <v-spacer></v-spacer>
        <v-chip size="small" color="primary">
          {{ elapsedTime }}s
        </v-chip>
      </div>

      <v-progress-linear
        :indeterminate="true"
        color="primary"
        height="8"
        rounded
      ></v-progress-linear>

      <div class="text-caption text-medium-emphasis mt-2">
        {{ message }}
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
const props = defineProps<{
  status?: string
  message?: string
}>()

const elapsedTime = ref(0)
let interval: NodeJS.Timeout | null = null

onMounted(() => {
  interval = setInterval(() => {
    elapsedTime.value++
  }, 1000)
})

onUnmounted(() => {
  if (interval) {
    clearInterval(interval)
  }
})
</script>
