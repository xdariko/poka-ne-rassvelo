<template>
  <section class="calendar">
    <h2 class="sr-only">Переход с 31 декабря на 5 января</h2>
    <div class="calendar__face" aria-hidden="true">
      <div class="calendar__digits">
        <div v-for="position in [0, 1]" :key="position" class="calendar__wheel">
          <Transition name="calendar-roll">
            <span :key="days[index][position]" class="calendar__value">{{ days[index][position] }}</span>
          </Transition>
        </div>
      </div>
      <div class="calendar__wheel--month calendar__wheel">
        <Transition name="calendar-roll">
          <span :key="month" class="calendar__value">{{ month }}</span>
        </Transition>
      </div>
    </div>
    <button class="button button--forward" @click="finish">
      <span class="button__label">Пропустить</span>
    </button>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef } from 'vue'

const { animate } = defineProps<{ animate: boolean }>()
const emit = defineEmits<{ complete: [] }>()
const days = ['31', '01', '02', '03', '04', '05']
const index = shallowRef(animate ? 0 : days.length - 1)
const month = computed(() => index.value === 0 ? 'декабря' : 'января')
let timer: number | undefined
let complete = false

function finish() {
  if (complete) return
  complete = true
  window.clearTimeout(timer)
  emit('complete')
}

function tick() {
  if (index.value === days.length - 1) {
    finish()
    return
  }
  index.value += 1
  timer = window.setTimeout(tick, index.value === days.length - 1 ? 900 : 235)
}

onMounted(() => {
  timer = window.setTimeout(tick, animate ? 500 : 900)
})
onUnmounted(() => window.clearTimeout(timer))
</script>
