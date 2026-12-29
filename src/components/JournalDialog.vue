<template>
  <dialog ref="dialog" class="journal" aria-label="Дневник" @cancel.prevent="emit('close')">
    <header class="journal__header">
      <nav class="journal__nav" aria-label="Разделы дневника">
        <button type="button" class="journal__tab" :aria-pressed="page === 'glossary'"
          @click="page = 'glossary'">Справочник</button>
        <button type="button" class="journal__tab" :aria-pressed="page === 'tree'"
          @click="page = 'tree'">Дерево сюжета</button>
      </nav>
      <button type="button" class="journal__close" aria-label="Закрыть дневник" autofocus @click="emit('close')">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M5 5L19 19M5 19L19 5" stroke="currentColor" stroke-width="1.6" />
        </svg>
      </button>
    </header>
    <GlossaryPanel v-if="page === 'glossary'" :seen="seen" :initial="entry" :censorship="censorship" />
    <StoryTree v-else :trail="trail" :seen="seen" :censorship="censorship" />
  </dialog>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'
import GlossaryPanel from './GlossaryPanel.vue'
import StoryTree from './StoryTree.vue'
import type { Entry } from '../content/glossary'

const { start, entry, seen, trail, censorship } = defineProps<{
  start: 'glossary' | 'tree'
  entry?: Entry
  seen: ReadonlySet<string>
  trail: readonly string[]
  censorship: boolean
}>()
const emit = defineEmits<{ close: [] }>()
const page = shallowRef(start)
const dialog = useTemplateRef('dialog')
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>
