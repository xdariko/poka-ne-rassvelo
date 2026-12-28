<template>
  <template v-for="(part, index) in parts" :key="index">
    <button v-if="part.entry" type="button" class="glossary-link" aria-haspopup="dialog"
      @click="emit('lookup', part.entry)">{{ part.text }}</button>
    <template v-else>{{ part.text }}</template>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { annotate, type Entry } from '../content/glossary'

const { text, sceneId } = defineProps<{ text: string; sceneId: string }>()
const emit = defineEmits<{ lookup: [entry: Entry] }>()
const parts = computed(() => annotate(text, sceneId))
</script>
