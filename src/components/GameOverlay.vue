<template>
  <dialog ref="dialog" class="overlay" aria-labelledby="overlay-title" @cancel.prevent="emit('close')">
    <h2 id="overlay-title" class="overlay__title">{{ kind === 'pause' ? 'Пауза' : 'Настройки' }}</h2>

    <div v-if="kind === 'pause'" class="overlay__actions">
      <button class="button button--row button--primary button--forward" autofocus
        @click="emit('close')"><span class="button__label">Продолжить</span></button>
      <button class="button button--row" @click="emit('journal', 'glossary')">
        <span class="button__label">Справочник</span>
      </button>
      <button class="button button--row" @click="emit('journal', 'tree')">
        <span class="button__label">Дерево сюжета</span>
      </button>
      <button class="button button--row" @click="emit('settings')">
        <span class="button__label">Настройки</span>
      </button>
      <button class="button button--row" @click="emit('menu')">
        <span class="button__label">В главное меню</span>
      </button>
    </div>

    <div v-else class="overlay__actions">
      <label v-for="option in switches" :key="option.key" class="overlay__switch">
        {{ option.label }}
        <input type="checkbox" :autofocus="option.key === 'sound'" :checked="settings[option.key]"
          @change="emit('toggle', option.key)" />
      </label>
      <button class="button overlay__back" @click="emit('close')">
        <span class="button__label">{{ inGame ? 'Назад к паузе' : 'Назад' }}</span>
      </button>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { Settings } from '../content/story'

const props = defineProps<{ kind: 'pause' | 'settings'; settings: Settings; inGame: boolean }>()
const emit = defineEmits<{ close: []; menu: []; settings: []; journal: [page: 'glossary' | 'tree']; toggle: [key: keyof Settings] }>()
const dialog = useTemplateRef('dialog')
const switches = [
  { key: 'sound', label: 'Звук' },
  { key: 'effects', label: 'Эффекты' },
  { key: 'censorship', label: 'Цензура' },
] as const

onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
watch(() => props.kind, () => dialog.value?.querySelector<HTMLElement>('[autofocus]')?.focus(), { flush: 'post', })
</script>
