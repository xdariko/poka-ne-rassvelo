<template>
  <section class="reader" :data-tone="scene.tone" aria-label="Сцена">
    <div class="reader__background" :style="backgroundStyle" aria-hidden="true"></div>
    <header class="reader__header">
      <span class="reader__date">{{ scene.date }}</span>
      <button class="button reader__pause" @click="$emit('pause')">
        <span class="button__label">Пауза</span>
      </button>
    </header>
    <div class="reader__dialogue" :class="{ 'reader__dialogue--choice': scene.choices }">
      <p v-if="scene.speaker" class="reader__speaker">{{ scene.speaker }}</p>
      <div class="reader__line" tabindex="0" aria-live="polite">{{ scene.text }}</div>
      <div v-if="scene.choices" ref="choiceList" class="reader__choices" role="group" aria-label="Варианты действий">
        <button v-for="choice in scene.choices" :key="choice.next"
          class="button button--row button--forward reader__choice"
          @click="$emit('choose', choice.next)">
          <span class="button__label">{{ choice.label }}</span>
        </button>
      </div>
      <button v-else class="button button--primary button--forward reader__next"
        aria-keyshortcuts="Space" @click="$emit('advance')">
        <span class="button__label">Далее</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import type { Scene, SceneId } from '../prototype'

const { scene } = defineProps<{ scene: Scene }>()
defineEmits<{ advance: []; choose: [next: SceneId]; pause: [] }>()
const choiceList = useTemplateRef('choiceList')

const backgroundStyle = computed(() => scene.background
  ? { backgroundImage: `url(${JSON.stringify(scene.background)})` }
  : undefined)

function focusChoice(direction: 1 | -1) {
  const buttons = Array.from(choiceList.value?.querySelectorAll('button') ?? [])
  const focusedIndex = buttons.findIndex((button) => button === document.activeElement)

  if (focusedIndex === -1) {
    (direction === 1 ? buttons[0] : buttons.at(-1))?.focus()
    return
  }

  const nextIndex = (focusedIndex + direction + buttons.length) % buttons.length
  buttons[nextIndex].focus()
}

defineExpose({ focusChoice })
</script>
