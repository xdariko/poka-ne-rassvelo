<template>
  <main class="novel" :class="{ 'novel--no-effects': !settings.effects }">
    <Transition name="screen-fade" mode="out-in">
      <section v-if="screen === 'menu'" key="menu" class="novel__opening" :style="menuArt" aria-labelledby="title">
        <SceneSnow v-if="settings.effects && windowArt" frame="window-fifth" :paused="!!overlay || !!journal" />
        <div class="novel__opening-content">
          <h1 id="title" class="novel__title">Пока не<br />рассвело</h1>
          <nav class="novel__menu" aria-label="Главное меню">
            <button class="button button--row button--primary button--forward" @click="start">
              <span class="button__label">Новая игра</span>
            </button>
            <button class="button button--row" :disabled="!checkpoint" @click="resume">
              <span class="button__label">Продолжить</span>
            </button>
            <button v-if="trail.length" class="button button--row" @click="journal = { page: 'tree' }">
              <span class="button__label">Дневник</span>
            </button>
            <button class="button button--row" @click="overlay = 'settings'">
              <span class="button__label">Настройки</span>
            </button>
          </nav>
        </div>
      </section>

      <section v-else-if="screen === 'warning'" key="warning" class="novel__center">
        <div class="novel__notice">
          <h2 class="novel__date">Перед началом</h2>
          <p class="novel__notice-text">В новелле затрагиваются темы депрессии, утраты и насилия.</p>
          <div class="novel__actions">
            <button class="button" @click="goToMenu"><span class="button__label">Назад</span></button>
            <button class="button button--primary button--forward" @click="screen = 'date'">
              <span class="button__label">Начать</span>
            </button>
          </div>
        </div>
      </section>

      <section v-else-if="screen === 'date'" key="date" class="novel__center novel__date-card">
        <h2 class="novel__date">День 31</h2>
        <button class="button button--primary button--forward" @click="begin"><span class="button__label">Далее</span></button>
      </section>

      <SceneReader v-else-if="screen === 'scene'"
        key="scene"
        ref="reader"
        class="novel__scene"
        :class="{ 'novel__scene--opening': openingScene }"
        :scene="current"
        :scene-id="position"
        @lookup="journal = { page: 'glossary', entry: $event }"
        :seen="seen"
        @inspect="seen.add($event)"
        :censorship="settings.censorship"
        @pause="overlay = 'pause'"
        @advance="advance"
        @choose="showScene"
      >
        <SceneSnow v-if="settings.effects && current.frame" :frame="current.frame" :paused="!!overlay || !!journal" />
      </SceneReader>

      <section v-else key="ending" class="novel__center">
        <h2 class="novel__date">Конец первой части</h2>
        <button class="button" @click="journal = { page: 'tree' }"><span class="button__label">Дерево сюжета</span></button>
        <button class="button button--primary button--forward" @click="goToMenu">
          <span class="button__label">В главное меню</span>
        </button>
      </section>
    </Transition>

    <GameOverlay v-if="overlay"
      :kind="overlay"
      :settings="settings"
      :in-game="screen === 'scene'"
      @close="closeOverlay"
      @menu="goToMenu"
      @settings="overlay = 'settings'"
      @toggle="toggleSetting"
      @journal="journal = { page: $event }"
    />
    <JournalDialog v-if="journal" :start="journal.page" :entry="journal.entry"
      :seen="seen" :trail="trail" :censorship="settings.censorship" @close="journal = null" />
  </main>
</template>

<script setup lang="ts">
import { computed, reactive, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import SceneSnow from './components/SceneSnow.vue'
import JournalDialog from './components/JournalDialog.vue'
import type { Entry } from './content/glossary'
import GameOverlay from './components/GameOverlay.vue'
import SceneReader from './components/SceneReader.vue'
import { firstScene, illustration, scenes, type SceneId, type Settings } from './content/story'

const screen = shallowRef<'menu' | 'warning' | 'date' | 'scene' | 'ending'>('menu')
const overlay = shallowRef<'pause' | 'settings' | null>(null)
const journal = shallowRef<{ page: 'glossary' | 'tree'; entry?: Entry } | null>(null)
// Preserve actual transitions, including a failed deduction followed by a retry.
const trail = reactive<SceneId[]>([])
const position = shallowRef<SceneId>(firstScene)
const checkpoint = shallowRef<SceneId | null>(null)
const settings = shallowRef<Settings>({ sound: true, effects: true, censorship: true })
// A playthrough remembers the passages reached and the objects deliberately examined.
const seen = reactive(new Set<string>())
function resolveScene(id: SceneId) {
  const scene = scenes[id]
  const recall = scene.recall
  return recall && seen.has(recall.after)
    ? { ...scene, text: recall.text, frame: recall.frame ?? scene.frame }
    : scene
}

const current = computed(() => {
  const scene = resolveScene(position.value)
  const choices = scene.choices?.filter(choice => !choice.requires || seen.has(choice.requires))
  return { ...scene, choices }
})
const reader = useTemplateRef('reader')
const openingScene = shallowRef(false)
const windowArt = illustration('window-fifth')
const menuArt = windowArt ? { '--opening-art': `url(${JSON.stringify(windowArt)})` } : undefined

watch(current, scene => {
  const targets = scene.choices?.map(choice => choice.next) ?? (scene.next ? [scene.next] : [])
  for (const frame of new Set(targets.map(id => resolveScene(id).frame))) {
    if (frame === scene.frame) continue
    const url = illustration(frame)
    if (url) new Image().src = url
  }
}, { immediate: true })

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

function handleKeydown(event: KeyboardEvent) {
  if (overlay.value || journal.value || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return

  if (event.repeat && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault()
    return
  }
  if (screen.value === 'date' && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault()
    begin()
    return
  }
  if (screen.value !== 'scene') return
  if (event.key === 'Escape' && reader.value?.closeDetail()) {
    event.preventDefault()
    return
  }
  if (current.value.choices) {
    const key = event.key.toLowerCase()
    const target = event.target
    if ((key === 'enter' || key === ' ') && !(target instanceof HTMLElement && (target.isContentEditable || target.closest('button, input, select, textarea')))) {
      event.preventDefault()
      reader.value?.chooseSelected()
      return
    }
    const down = key === 'arrowdown' || key === 's' || event.code === 'KeyS'
    const up = key === 'arrowup' || key === 'w' || event.code === 'KeyW'
    if (!down && !up) return

    event.preventDefault()
    reader.value?.focusChoice(down ? 1 : -1)
    return
  }

  if (event.key !== ' ' && event.key !== 'Enter') return

  const target = event.target
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest('button, input, select, textarea'))) return

  event.preventDefault()
  if (!reader.value?.closeDetail()) advance()
}

function showScene(next: SceneId) {
  openingScene.value = screen.value === 'date'
  if (trail.at(-1) !== next) trail.push(next)
  seen.add(next)
  position.value = next
  checkpoint.value = next
  screen.value = 'scene'
}

function start() {
  screen.value = 'warning'
}

function begin() {
  seen.clear()
  trail.length = 0
  showScene(firstScene)
}

function resume() {
  if (checkpoint.value) showScene(checkpoint.value)
}

function advance() {
  if (current.value.task && current.value.objects?.some(item => !seen.has(item.id))) return
  if (current.value.next) {
    showScene(current.value.next)
  } else if (!current.value.choices) {
    checkpoint.value = null
    screen.value = 'ending'
  }
}

function closeOverlay() {
  overlay.value = overlay.value === 'settings' && screen.value === 'scene' ? 'pause' : null
}

function toggleSetting(setting: keyof Settings) {
  settings.value = { ...settings.value, [setting]: !settings.value[setting] }
}

function goToMenu() {
  overlay.value = null
  openingScene.value = false
  screen.value = 'menu'
}
</script>
