<template>
  <dialog ref="dialog" class="overlay" aria-labelledby="overlay-title" @cancel.prevent="emit('close')">
    <h2 id="overlay-title">{{ kind === 'pause' ? 'Пауза' : 'Настройки' }}</h2>
    <div v-if="kind === 'pause'" class="overlay__actions">
      <button class="button button--primary" autofocus @click="emit('close')">Продолжить</button>
      <button class="button" @click="emit('settings')">Настройки</button>
      <button class="button" @click="emit('menu')">В главное меню</button>
    </div>
    <div v-else class="overlay__actions">
      <label v-for="option in switches" :key="option.key" class="overlay__switch">
        {{ option.label }}
        <input type="checkbox" :autofocus="option.key === 'sound'" :checked="settings[option.key]"
          @change="emit('toggle', option.key)" />
      </label>
      <button class="button" @click="emit('close')">{{ inGame ? 'Назад к паузе' : 'Назад' }}</button>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { Settings } from '../prototype'

const props = defineProps<{ kind: 'pause' | 'settings'; settings: Settings; inGame: boolean }>()
const emit = defineEmits<{
  close: []; menu: []; settings: []; toggle: [key: keyof Settings]
}>()
const dialog = useTemplateRef('dialog')
const switches = [
  { key: 'sound', label: 'Звук' },
  { key: 'effects', label: 'Эффекты' },
  { key: 'censorship', label: 'Цензура' },
] as const

onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
watch(() => props.kind, () => dialog.value?.querySelector<HTMLElement>('[autofocus]')?.focus(), {
  flush: 'post',
})
</script>
