<template>
  <div ref="viewport" class="inspection" role="group" :aria-label="task || 'Осмотр предметов'"
    @wheel="panWithWheel">
    <div class="inspection__canvas" @click="toggleDialogue">
      <img class="inspection__image" :src="art" alt="" draggable="false" />
      <slot />
      <svg class="inspection__areas" viewBox="0 0 100 100" preserveAspectRatio="none">
        <g ref="areas">
          <polygon v-for="item in objects" :key="item.id" class="inspection__object"
            :points="item.outline" role="button" tabindex="0"
            :aria-label="item.label + (seen.has(item.id) ? ', осмотрено' : '')"
            :aria-pressed="selected === item"
            @focus="revealObject"
            @keydown.enter.space.prevent="activate($event, item)"
            @click.stop="toggle(item)" />
        </g>
      </svg>
    </div>
  </div>

  <div v-show="!hidden" class="reader__dialogue inspection__dialogue">
    <p v-if="speaker && !selected" class="reader__speaker">{{ speaker }}</p>
    <div aria-live="polite" aria-atomic="true">
      <div :key="selected?.id" class="reader__line inspection__text" tabindex="0"><template v-if="selected">{{ selected.text }}</template><slot v-else name="line" /></div>
    </div>
    <button v-if="selected" class="button button--primary reader__next"
      aria-keyshortcuts="Escape" @click="closeDetail">
      <span class="button__label">К сцене</span>
    </button>
    <button v-else class="button button--primary button--forward reader__next"
      :disabled="!!task && !complete" @click="emit('advance')">
      <span class="button__label">{{ task || 'Далее' }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef, useTemplateRef } from 'vue'
import type { SceneObject } from '../content/story'

const { objects, seen } = defineProps<{
  objects: SceneObject[]
  seen: ReadonlySet<string>
  task?: string
  art: string
  speaker?: string
}>()
const emit = defineEmits<{ inspect: [id: string]; advance: [] }>()
const selected = shallowRef<SceneObject | null>(null)
const hidden = shallowRef(false)
const complete = computed(() => objects.every(item => seen.has(item.id)))
const viewport = useTemplateRef('viewport')
const areas = useTemplateRef('areas')

// Center the interactive part of a cropped frame. Native scrolling keeps the
// rest of the picture reachable by touch, including in portrait orientation.
function frameObjects() {
  const view = viewport.value
  const box = areas.value?.getBBox()
  if (!view || !box) return
  view.scrollLeft = view.scrollWidth * (box.x + box.width / 2) / 100 - view.clientWidth / 2
  view.scrollTop = view.scrollHeight * (box.y + box.height / 2) / 100 - view.clientHeight / 2
}

const resize = new ResizeObserver(frameObjects)
onMounted(() => resize.observe(viewport.value!))
onUnmounted(() => resize.disconnect())

function panWithWheel(event: WheelEvent) {
  const view = viewport.value!
  if (event.ctrlKey || event.deltaX || view.scrollWidth <= view.clientWidth) return
  event.preventDefault()
  view.scrollLeft += event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1)
}

function revealObject(event: FocusEvent) {
  const area = event.currentTarget as SVGPolygonElement
  if (area.matches(':focus-visible')) area.scrollIntoView({ block: 'center', inline: 'center' })
}

function activate(event: KeyboardEvent, item: SceneObject) {
  if (!event.repeat) toggle(item)
}

function toggle(item: SceneObject) {
  hidden.value = false
  if (selected.value === item) {
    closeDetail()
    return
  }
  selected.value = item
  emit('inspect', item.id)
}

function toggleDialogue() {
  if (!closeDetail()) hidden.value = true
}

function closeDetail() {
  const wasOpen = hidden.value || !!selected.value
  hidden.value = false
  selected.value = null
  return wasOpen
}

defineExpose({ closeDetail })
</script>
