<template>
  <section class="reader" :class="{ 'reader--inspect': scene.objects }" :data-tone="scene.tone" aria-label="Сцена">
    <div v-if="!scene.objects || wide" class="reader__background" :class="{ 'reader__background--wide': wide }"
      :style="backgroundStyle" aria-hidden="true">
      <div v-if="!scene.objects" class="reader__art" :class="{ 'reader__art--phone': frame && phoneFrames.has(frame) }">
        <slot v-if="background" />
      </div>
    </div>
    <h2 v-if="scene.title" class="reader__title">{{ scene.title }}</h2>
    <span v-if="scene.inscription" class="reader__inscription">{{ scene.inscription }}</span>

    <header class="reader__header">
      <span class="reader__date">{{ scene.title ? '' : scene.date }}</span>
      <button class="button reader__pause" @click="$emit('pause')">
        <span class="button__label">Пауза</span>
      </button>
    </header>

    <SceneInspection v-if="scene.objects && background" ref="inspection"
      :key="scene.objects[0].id" :objects="scene.objects" :task="scene.task"
      :seen="seen" :art="background" :speaker="scene.speaker"
      @inspect="emit('inspect', $event)" @advance="emit('advance')">
      <slot />
      <template #line><GlossaryText :text="text" :scene-id="sceneId" @lookup="emit('lookup', $event)" /></template>
    </SceneInspection>

    <div v-else class="reader__dialogue" :class="{ 'reader__dialogue--choice': scene.choices }">
      <p v-if="scene.speaker" class="reader__speaker">
        <button v-if="speakerEntry" type="button" class="glossary-link" aria-haspopup="dialog"
          @click="emit('lookup', speakerEntry)">{{ scene.speaker }}</button>
        <template v-else>{{ scene.speaker }}</template>
      </p>
      <div v-if="scene.text" :key="text" class="reader__line" :class="{ 'reader__line--cue': scene.cue }" tabindex="0"
        aria-live="polite">
        <GlossaryText :text="text" :scene-id="sceneId" @lookup="emit('lookup', $event)" />
      </div>

      <div v-if="scene.choices" ref="choiceList" class="reader__choices" role="group" aria-label="Варианты действий">
        <button v-for="(choice, index) in scene.choices" :key="choice.next"
          class="button button--row reader__choice"
          :class="{ 'reader__choice--selected': selectedChoice === index }"
          @pointerenter="pointAtChoice(index)" @focus="selectedChoice = index"
          @click="$emit('choose', choice.next)">
          <span class="button__label">{{ choice.label }}</span>
        </button>
      </div>

      <button v-else class="button button--primary button--forward reader__next"
        aria-keyshortcuts="Space Enter" @click="$emit('advance')">
        <span class="button__label">Далее</span>
      </button>
    </div>

  </section>
</template>

<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import GlossaryText from './GlossaryText.vue'
import { glossary, type Entry } from '../content/glossary'
import SceneInspection from './SceneInspection.vue'
import { displayText, illustration, type Scene, type SceneId } from '../content/story'

const { scene, sceneId, seen, censorship } = defineProps<{ scene: Scene; sceneId: SceneId; seen: ReadonlySet<string>; censorship: boolean }>()
const speakerEntry = computed(() => glossary.find(item => item.character === scene.speaker && seen.has(item.scene)))
const frame = computed(() => scene.frame)
const inspection = useTemplateRef('inspection')
const emit = defineEmits<{ lookup: [entry: Entry]; inspect: [id: string]; advance: []; choose: [next: SceneId]; pause: [] }>()
const choiceList = useTemplateRef('choiceList')
const selectedChoice = shallowRef(0)
watch(() => scene, () => { selectedChoice.value = 0 })

const phoneFrames = new Set(['komsomolskaya-phone', 'komsomolskaya-phone-nine', 'komsomolskaya-message'])

// Keep separated characters and inspection targets in view on narrow screens.
const wideFrames = new Set([
  'prologue-bedroom', 'prologue-crutch', 'prologue-kitchen',
  'prologue-kitchen-wall', 'prologue-landing', 'window-fifth',
  'prologue-cutaway-house', 'home-bed-dawn', 'home-ceiling-dawn',
  'home-alarm-reach', 'hand-under-blanket', 'home-living',
  'home-door-inside', 'home-kitchen-day', 'home-kitchen-evening',
  'home-kitchen-night', 'home-balcony-day', 'home-coffee',
  'office-day', 'office-evening', 'office-evening-after-roma',
  'office-stepanych-writes', 'office-refusal-drawer', 'office-refusal-on-desk',
  'office-refusal-off-desk', 'refusal-paper-corner', 'canteen-empty',
  'canteen-fridge', 'briefing-empty', 'briefing-hall',
  'tonya-container', 'tonya-take', 'nina-peephole',
  'nina-raised-sleeve', 'nina-leaving',
  'office-day-occupied', 'office-roma-doorway',
  'dorm-landing-top', 'dorm-landing', 'dorm-window', 'dorm-boots',
  'dorm-pan-scrape', 'dorm-cook-pan', 'dorm-keys-loose', 'dorm-keys',
  'dorm-threshold-trace', 'dorm-threshold-open', 'dorm-door-handle',
  'dorm-witness-dialogue', 'dorm-witness-nod', 'dorm-witness-glance', 'dorm-witness-down',
  'dorm-witness-talk', 'dorm-witness-admits', 'dorm-witness-memory', 'home-gleb-call',
  'dorm-roma-blank', 'dorm-roma-dialogue', 'dorm-roma-stove',
  'dorm-notebook-sill', 'dorm-notebook-rest', 'dorm-notebook-return',
  'dorm-writing', 'dorm-writing-name', 'dorm-fried-eggs',
  'dorm-cook-dialogue', 'dorm-cook-doubt',
  'dorm-kitchen-corridor', 'dorm-stairs-exit', 'home-tv-on', 'home-remote',
  'home-coffee-scoop', 'home-coffee-pour', 'phone-mom-incoming', 'home-answer-press',
  'home-cup-down', 'home-kitchen-call', 'home-decline-press', 'home-phone-after-decline',
  'canteen-lunch', 'canteen-table-gleb-tonya', 'canteen-after-lunch', 'ops-birthday',
  'previous-canteen-empty', 'canteen-thread', 'canteen-roll', 'canteen-cigarette', 'canteen-gleb',
  'canteen-tonya-aside', 'canteen-ring', 'canteen-roma', 'canteen-roma-turn',
  'canteen-roma-button', 'canteen-roma-listens', 'canteen-overfilled-cup',
  'canteen-roma-question', 'canteen-roma-memory',
  'canteen-spill', 'canteen-potatoes', 'birthday-arrival', 'birthday-cake', 'birthday-guests',
  'birthday-clink', 'birthday-corner', 'birthday-stepanych',
  'home-window-snowflake', 'garages-pipe-day', 'garages-roma', 'garages-roma-calm', 'garages-pipe-leaving',
  'vetrov-gate-tracks', 'vetrov-photo-wide', 'vetrov-photo-crops',
  'stakeout-windshield', 'stakeout-wipe', 'stakeout-cars', 'stakeout-car-second', 'stakeout-departure',
  'stakeout-tea', 'stakeout-mug-transfer', 'stakeout-notebook', 'stakeout-notebook-late',
  'stakeout-flask', 'stakeout-vent', 'stakeout-vent-return', 'roma-heater', 'stakeout-radio',
  'bus-station-exterior', 'cafe-empty', 'bus-cafe-spill', 'bus-cafe-table-edge', 'bus-cafe-window-table',
  'bus-cafe-customer', 'bus-cafe-wrap', 'lida-glance', 'bus-cafe-lean', 'bus-cafe-exit',
  'investigation-evening', 'investigation-briefcase', 'ops-photos-window',
  'ops-hall-empty', 'ops-last-sunset', 'ops-container', 'ops-container-handoff', 'ops-last-sunset-empty',
  'previous-office-evening', 'ops-dinner-before', 'ops-fork-under-desk', 'ops-fight', 'ops-fight-aftermath',
  'ops-roma-blocks-door', 'previous-office-evening-after-roma', 'ops-hall-tonya', 'ops-hall-late',
  'komsomolskaya-yard-night', 'mikhailych-taiga-walk', 'komsomolskaya-upper-windows',
  'mikhailych-taiga-return', 'komsomolskaya-entry', 'komsomolskaya-stair-base',
  'komsomolskaya-stair-dark', 'komsomolskaya-rail-hand', 'komsomolskaya-rail-blur',
])
const wideInspections = new Set(['ops-open-dinner', 'komsomolskaya-yard-night', 'komsomolskaya-mailboxes'])
const wide = computed(() => frame.value && (scene.objects ? wideInspections : wideFrames).has(frame.value))
const background = computed(() => illustration(frame.value))
const backgroundStyle = computed(() => background.value ? { backgroundImage: `url(${JSON.stringify(background.value)})` } : undefined)
const text = computed(() => displayText(scene.text, censorship))

function focusChoice(direction: 1 | -1) {
  const buttons = Array.from(choiceList.value?.querySelectorAll('button') ?? [])
  if (!buttons.length) return
  const nextIndex = (selectedChoice.value + direction + buttons.length) % buttons.length
  buttons[nextIndex].focus()
}

function pointAtChoice(index: number) {
  selectedChoice.value = index
  if (choiceList.value?.contains(document.activeElement)) {
    choiceList.value.querySelectorAll('button')[index]?.focus({ preventScroll: true })
  }
}

function chooseSelected() {
  const choice = scene.choices?.[selectedChoice.value]
  if (choice) emit('choose', choice.next)
}

function closeDetail() {
  return inspection.value?.closeDetail() ?? false
}

defineExpose({ focusChoice, chooseSelected, closeDetail })
</script>
