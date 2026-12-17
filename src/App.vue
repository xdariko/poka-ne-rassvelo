<template>
  <main class="novel" :class="{ 'novel--no-effects': !settings.effects }">
    <Transition name="screen-fade" mode="out-in">
      <section v-if="screen === 'menu'" key="menu" class="novel__opening" :style="menuArt" aria-labelledby="title">
        <div class="novel__opening-content">
          <h1 id="title" class="novel__title">Пока не<br />рассвело</h1>
          <nav class="novel__menu" aria-label="Главное меню">
            <button class="button button--row button--primary button--forward" @click="start">
              <span class="button__label">Новая игра</span>
            </button>
            <button class="button button--row" :disabled="!checkpoint" @click="resume">
              <span class="button__label">Продолжить</span>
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
      </section>

      <SceneReader v-else-if="screen === 'scene'" 
        key="scene"
        ref="reader" 
        class="novel__scene"
        :class="{ 'novel__scene--opening': openingScene }" 
        :scene="current" 
        :frame="currentFrame"
        :censorship="settings.censorship"
        @pause="overlay = 'pause'" 
        @advance="advance" 
        @choose="showScene" 
      />

      <section v-else key="ending" class="novel__center">
        <h2 class="novel__date">Конец первой части</h2>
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
    />
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import GameOverlay from './components/GameOverlay.vue'
import SceneReader from './components/SceneReader.vue'
import { firstScene, illustration, scenes, type SceneId, type Settings } from './content/story'

const screen = shallowRef<'menu' | 'warning' | 'date' | 'scene' | 'ending'>('menu')
const overlay = shallowRef<'pause' | 'settings' | null>(null)
const position = shallowRef<SceneId>(firstScene)
const checkpoint = shallowRef<SceneId | null>(null)
const settings = shallowRef<Settings>({ sound: true, effects: true, censorship: true })
const current = computed(() => scenes[position.value])
const frameIndex = shallowRef(0)
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
const reducedMotion = shallowRef(motionPreference.matches)
const sequenceFrame = computed(() => settings.value.effects && !reducedMotion.value ? current.value.frameSequence?.[frameIndex.value] : undefined)
const currentFrame = computed(() => sequenceFrame.value?.frame ?? current.value.frame)
const reader = useTemplateRef('reader')
const openingScene = shallowRef(false)
const windowArt = illustration('window-fifth')
const menuArt = windowArt ? { '--opening-art': `url(${JSON.stringify(windowArt)})` } : undefined

watch(screen, (value, _previous, onCleanup) => {
  if (value !== 'date') return
  const timer = window.setTimeout(() => showScene(firstScene), 2200)
  onCleanup(() => window.clearTimeout(timer))
})

watch([screen, position, overlay], ([activeScreen, _position, activeOverlay], _previous, onCleanup) => {
  if (activeScreen !== 'scene' || activeOverlay || !current.value.duration) return
  const timer = window.setTimeout(advance, current.value.duration)
  onCleanup(() => window.clearTimeout(timer))
})

watch([screen, sequenceFrame, overlay], ([activeScreen, shot, activeOverlay], _previous, onCleanup) => {
  if (activeScreen !== 'scene' || !shot || activeOverlay) return
  const timer = window.setTimeout(() => { frameIndex.value += 1 }, shot.duration)
  onCleanup(() => window.clearTimeout(timer))
})

watch(current, (scene) => {
  const targets = scene.choices?.map(choice => choice.next) ?? (scene.next ? [scene.next] : [])
  const frames = new Set<string>()
  for (const fragment of [scene, ...targets.map(id => scenes[id])]) {
    if (fragment.frame) frames.add(fragment.frame)
    for (const shot of fragment.frameSequence ?? []) frames.add(shot.frame)
  }
  if (scene.frame) frames.delete(scene.frameSequence?.[0]?.frame ?? scene.frame)
  for (const frame of frames) {
    const url = illustration(frame)
    if (url) new Image().src = url
  }
}, { immediate: true })

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  motionPreference.addEventListener('change', updateMotionPreference)
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  motionPreference.removeEventListener('change', updateMotionPreference)
})

function updateMotionPreference(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches
}

function handleKeydown(event: KeyboardEvent) {
  if (overlay.value || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return

  if (screen.value === 'scene' && current.value.choices) {
    const key = event.key.toLowerCase()
    const target = event.target
    if ((key === 'enter' || key === ' ') && !(target instanceof HTMLElement && (target.isContentEditable || target.closest('button, input, select, textarea')))) {
      event.preventDefault()
      if (!event.repeat) reader.value?.chooseSelected()
      return
    }
    const down = key === 'arrowdown' || key === 's' || event.code === 'KeyS'
    const up = key === 'arrowup' || key === 'w' || event.code === 'KeyW'
    if (!down && !up) return

    event.preventDefault()
    reader.value?.focusChoice(down ? 1 : -1)
    return
  }

  if (event.key !== ' ' || screen.value !== 'scene') return

  const target = event.target
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest('button, input, select, textarea'))) return

  event.preventDefault()
  if (event.repeat) return

  advance()
}

function showScene(next: SceneId) {
  openingScene.value = screen.value === 'date'
  frameIndex.value = 0
  position.value = next
  checkpoint.value = next
  screen.value = 'scene'
}

function start() {
  screen.value = 'warning'
}

function resume() {
  if (checkpoint.value) showScene(checkpoint.value)
}

function advance() {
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
