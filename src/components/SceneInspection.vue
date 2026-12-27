<template>
  <div class="inspection" role="group" :aria-label="task || 'Осмотр предметов'">
    <div class="inspection__canvas">
      <img class="inspection__image" :src="art" alt="" />
      <button v-for="item in objects" :key="item.id" class="inspection__point"
        :class="{ 'inspection__point--seen': seen.has(item.id) }"
        :style="{ left: item.x + '%', top: item.y + '%' }"
        :aria-label="item.label + (seen.has(item.id) ? ', осмотрено' : '')"
        :aria-pressed="selected === item"
        @pointerenter="preview($event, item)" @pointerleave="hovered = null"
        @focus="previewFocus($event, item)" @blur="hovered = null"
        @click="toggle(item)">
        <span class="inspection__ring" aria-hidden="true"></span>
      </button>
    </div>
  </div>

  <div class="reader__dialogue inspection__dialogue">
    <section class="inspection__description" aria-live="polite" aria-atomic="true">
      <div class="inspection__heading">
        <span v-if="detail">{{ detail.label }}</span>
        <span v-else-if="task">{{ count === objects.length ? 'Обе улики осмотрены' : 'Нажмите на обе метки' }}</span>
        <span v-else-if="speaker">{{ speaker }}</span>
        <span v-else>Осмотр по нажатию</span>
        <span v-if="hovered && !seen.has(hovered.id)" class="inspection__hint">Нажмите, чтобы отметить</span>
        <span class="inspection__count" :aria-label="'Осмотрено ' + count + ' из ' + objects.length">
          {{ count }} / {{ objects.length }}
        </span>
      </div>
      <p :key="detail?.id" class="reader__line inspection__text" tabindex="0"><strong v-if="task && speaker && !detail">{{ speaker }} — </strong>{{ detail?.text ?? text }}</p>
    </section>
    <button v-if="selected" class="button button--primary reader__next inspection__back"
      aria-keyshortcuts="Escape" @click="closeDetail">
      <span class="button__label">К сцене</span>
    </button>
    <button v-else class="button button--primary button--forward reader__next"
      :disabled="!!task && count < objects.length" @click="emit('advance')">
      <span class="button__label">{{ task || 'Далее' }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import type { SceneObject } from '../content/story'

const { objects, seen } = defineProps<{
  objects: SceneObject[]
  seen: ReadonlySet<string>
  task?: string
  art: string
  text: string
  speaker?: string
}>()
const emit = defineEmits<{ inspect: [id: string]; advance: [] }>()
const selected = shallowRef<SceneObject | null>(null)
const hovered = shallowRef<SceneObject | null>(null)
const detail = computed(() => hovered.value ?? selected.value)
const count = computed(() => objects.filter(item => seen.has(item.id)).length)

function preview(event: PointerEvent, item: SceneObject) {
  if (event.pointerType === 'mouse') hovered.value = item
}

function previewFocus(event: FocusEvent, item: SceneObject) {
  if ((event.target as HTMLElement).matches(':focus-visible')) hovered.value = item
}

function toggle(item: SceneObject) {
  if (selected.value === item) {
    closeDetail()
    return
  }
  selected.value = item
  emit('inspect', item.id)
}

function closeDetail() {
  const wasOpen = !!detail.value
  hovered.value = selected.value = null
  return wasOpen
}

defineExpose({ closeDetail })
</script>
