<template>
  <main class="novel" :data-tone="tone" :class="{ 'novel--no-effects': !settings.effects }">
    <Transition name="screen-fade" mode="out-in">
      <section v-if="screen === 'menu'" key="menu" class="novel__opening" aria-labelledby="title">
        <h1 id="title" class="novel__title">Пока не<br />рассвело</h1>
        <nav class="novel__menu" aria-label="Главное меню">
          <button class="button button--primary" @click="start">Новая игра</button>
          <button class="button" :disabled="!checkpoint" @click="resume">Продолжить</button>
          <button class="button" @click="overlay = 'settings'">Настройки</button>
        </nav>
      </section>

      <section v-else-if="screen === 'warning'" key="warning" class="novel__center">
        <div class="novel__notice">
          <h2>Перед началом</h2>
          <p>В новелле затрагиваются темы депрессии, утраты и насилия.</p>
          <div class="novel__actions">
            <button class="button" @click="goToMenu">Назад</button>
            <button class="button button--primary" @click="screen = 'date'">Начать</button>
          </div>
        </div>
      </section>

      <section v-else-if="screen === 'date'" key="date" class="novel__center">
        <h2 class="novel__date">31 декабря</h2>
        <button class="button" @click="showScene('opening')">Далее</button>
      </section>

      <SceneReader v-else-if="screen === 'scene'" key="scene" v-bind="current"
        @pause="overlay = 'pause'" @advance="advance" @choose="showScene" />

      <CalendarTransition v-else-if="screen === 'calendar'" key="calendar"
        :animate="settings.effects && !reducedMotion.matches" @complete="showScene('january')" />

      <section v-else key="ending" class="novel__center">
        <h2 class="novel__date">Конец демо</h2>
        <button class="button" @click="goToMenu">В главное меню</button>
      </section>
    </Transition>

    <GameOverlay v-if="overlay" :kind="overlay" :settings="settings"
      :in-game="screen === 'scene'" @close="closeOverlay" @menu="goToMenu"
      @settings="overlay = 'settings'" @toggle="toggleSetting" />
  </main>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import CalendarTransition from './components/CalendarTransition.vue'
import GameOverlay from './components/GameOverlay.vue'
import SceneReader from './components/SceneReader.vue'
import { scenes, type SceneId, type Settings } from './prototype'

const screen = shallowRef<'menu' | 'warning' | 'date' | 'scene' | 'calendar' | 'ending'>('menu')
const overlay = shallowRef<'pause' | 'settings' | null>(null)
const position = shallowRef<SceneId>('opening')
const checkpoint = shallowRef<SceneId | null>(null)
const settings = shallowRef<Settings>({ sound: true, effects: true, censorship: true })
const current = computed(() => scenes[position.value])
const tone = computed(() => screen.value === 'scene' ? current.value.tone : 'night')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function showScene(next: SceneId) {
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
  } else if (position.value === 'january') {
    checkpoint.value = null
    screen.value = 'ending'
  } else {
    screen.value = 'calendar'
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
  screen.value = 'menu'
}
</script>
