<template>
  <section class="reader" aria-label="Сцена">
    <header class="reader__header">
      <span>{{ date }}</span>
      <button class="button button--quiet" @click="$emit('pause')">Пауза</button>
    </header>
    <div class="reader__frame" aria-hidden="true"></div>
    <div class="reader__dialogue">
      <p v-if="speaker" class="reader__speaker">{{ speaker }}</p>
      <div class="reader__line" tabindex="0" aria-live="polite">{{ text }}</div>
      <div v-if="choices" class="reader__choices" aria-label="Варианты действий">
        <button v-for="choice in choices" :key="choice.next" class="button reader__choice"
          @click="$emit('choose', choice.next)">
          {{ choice.label }}
        </button>
      </div>
      <button v-else class="button button--primary reader__next" @click="$emit('advance')">Далее</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Choice, SceneId } from '../prototype'

defineProps<{ date: string; speaker?: string; text: string; choices?: Choice[] }>()
defineEmits<{ advance: []; choose: [next: SceneId]; pause: [] }>()
</script>
