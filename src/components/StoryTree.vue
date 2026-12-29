<template>
  <div class="tree">
    <nav ref="chaptersNav" class="tree__chapters" aria-label="Пройденные главы">
      <button v-for="group in chapters" :key="group.number" class="tree__chapter"
        :aria-current="group.number === active ? 'true' : undefined"
        @click="jump(group.number)">
        {{ group.number === '01' ? 'Пролог' : 'Глава ' + group.number }}
      </button>
    </nav>
    <div ref="canvas" class="tree__canvas" tabindex="0" role="region" aria-label="События слева направо"
      @scroll="sync" @wheel="wheel" @pointerdown="startDrag" @pointermove="move"
      @pointerup="drag = null" @pointercancel="drag = null" @lostpointercapture="drag = null">
      <ol class="tree__path">
        <template v-for="chapter in chapters" :key="chapter.number">
          <li v-for="node in chapter.nodes" :key="node.index" class="tree__step"
            :data-chapter="node.first ? chapter.number : undefined">
            <button type="button" class="tree__event" :aria-current="node.current ? 'step' : undefined"
              aria-haspopup="dialog" @click="inspect(node)">
              <img v-if="illustration(scenes[node.id].frame)" :src="illustration(scenes[node.id].frame)"
                alt="" draggable="false" loading="lazy" />
              <span class="tree__body">
                <span class="journal__caption">
                  {{ node.current ? 'Сейчас' : node.first ? 'Глава ' + chapter.number : node.response ? 'После выбора' : node.choices ? 'Выбор' : node.objects ? 'Осмотр' : 'Последствие' }}
                  <template v-if="node.objects"> · {{ node.objects.length }} из {{ node.total }}</template>
                </span>
                <span class="tree__name">{{ node.title }}</span>
              </span>
            </button>
            <div v-if="node.choices" class="tree__fork"
              :style="{ gridTemplateRows: `repeat(${node.choices.length}, minmax(0, 1fr))` }">
              <svg class="tree__lines" viewBox="0 0 52 100" preserveAspectRatio="none" aria-hidden="true">
                <path v-for="(choice, i) of node.choices" :key="i" :class="{ 'tree__line--taken': choice.selected }"
                  :d="connection(i, node.choices.length)" />
              </svg>
              <div v-for="(choice, i) in node.choices" :key="i" class="tree__branch"
                :class="{ 'tree__branch--taken': choice.selected }">
                <span class="tree__status">{{ choice.selected ? 'Выбрано' : !choice.label ? 'Закрыто' : node.current ? 'Доступно' : 'Пропущено' }}</span>
                {{ choice.label ?? 'Скрытая ветка' }}
              </div>
              <svg v-if="!node.current" class="tree__lines tree__lines--back" viewBox="0 0 52 100" preserveAspectRatio="none" aria-hidden="true">
                <path class="tree__line--taken" :d="connection(node.choices.findIndex(item => item.selected), node.choices.length)" />
              </svg>
            </div>
            <span v-else-if="!node.current" class="tree__connector">
              <span v-if="node.retry" class="tree__return">↶ Повтор</span>
            </span>
          </li>
        </template>
      </ol>
    </div>
    <div class="tree__controls">
      <button class="button" aria-label="Прокрутить влево" :disabled="atStart" @click="pan(-1)">←</button>
      <button class="button" @click="jump()">К текущей сцене</button>
      <button class="button" aria-label="Прокрутить вправо" :disabled="atEnd" @click="pan(1)">→</button>
    </div>
    <dialog ref="detail" class="tree__detail" autofocus aria-labelledby="event-title" @close="selected = null">
      <template v-if="selected">
        <img v-if="illustration(scenes[selected.id].frame)" :src="illustration(scenes[selected.id].frame)" alt="" />
        <div class="tree__copy">
          <h3 id="event-title">{{ selected.title }}</h3>
          <p v-if="selected.reason" class="tree__reason">Связано с событием «{{ selected.reason }}»</p>
          <p v-if="selected.text">
            <strong v-if="scenes[selected.id].speaker">{{ scenes[selected.id].speaker }} · </strong>{{ displayText(selected.text, censorship) }}
          </p>
          <p v-for="item in selected.objects" :key="item.id">
            <strong>{{ item.label }}</strong> · {{ displayText(item.text, censorship) }}
          </p>
          <p v-if="selected.objects && !selected.objects.length">Пока ничего не осмотрено.</p>
          <button class="button button--primary" @click="detail?.close()">← К дереву</button>
        </div>
      </template>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { scenes, displayText, illustration } from '../content/story'
import { buildTree } from '../content/storyTree'

const { trail, seen, censorship } = defineProps<{
  trail: readonly string[]
  seen: ReadonlySet<string>
  censorship: boolean
}>()
const chapters = computed(() => buildTree(trail, seen, scenes))
type StoryNode = ReturnType<typeof buildTree>[number]['nodes'][number]
const selected = shallowRef<StoryNode | null>(null)
const active = shallowRef('')
const canvas = useTemplateRef('canvas')
const detail = useTemplateRef('detail')
const chaptersNav = useTemplateRef('chaptersNav')
const atStart = shallowRef(true)
const atEnd = shallowRef(true)

async function inspect(node: StoryNode) {
  selected.value = node
  await nextTick()
  detail.value?.showModal()
  if (detail.value) detail.value.scrollTop = 0
}

function connection(index: number, count: number) {
  const y = (index + .5) * 100 / count
  return `M0 50 C30 50 22 ${y} 52 ${y}`
}

function sync() {
  const view = canvas.value
  if (!view) return
  atStart.value = view.scrollLeft < 1
  atEnd.value = view.scrollLeft + view.clientWidth >= view.scrollWidth - 1
  const starts = [...view.querySelectorAll<HTMLElement>('[data-chapter]')]
  const chapter = starts.filter(item => item.offsetLeft <= view.scrollLeft + 25).at(-1)
  active.value = (atEnd.value ? starts.at(-1) : chapter ?? starts[0])?.dataset.chapter ?? ''
}

watch(active, () => chaptersNav.value?.querySelector('[aria-current]')?.scrollIntoView({
  inline: 'nearest', block: 'nearest',
}), { flush: 'post' })

function jump(chapter?: string) {
  const view = canvas.value
  if (!view) return
  const target = chapter ? `[data-chapter="${chapter}"]` : '[aria-current="step"]'
  const item = view.querySelector<HTMLElement>(target)
  if (item) view.scrollLeft = item.offsetLeft - 24
  sync()
}

function pan(direction: number) {
  const view = canvas.value
  if (view) view.scrollLeft += direction * Math.min(view.clientWidth * .78, 450)
}

function wheel(event: WheelEvent) {
  if (!canvas.value || event.ctrlKey || event.deltaX || !event.deltaY) return
  event.preventDefault()
  canvas.value.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : 1)
}

// Touch uses native momentum scrolling. Only take over a mouse click after an actual drag.
let drag: { x: number; left: number } | null = null
function startDrag(event: PointerEvent) {
  if (event.pointerType === 'mouse' && event.button === 0 && canvas.value) {
    drag = { x: event.clientX, left: canvas.value.scrollLeft }
  }
}

function move(event: PointerEvent) {
  const view = canvas.value
  if (!drag || !view || !(event.buttons & 1)) return
  const dx = event.clientX - drag.x
  if (Math.abs(dx) < 5 && !view.hasPointerCapture(event.pointerId)) return
  view.setPointerCapture(event.pointerId)
  view.scrollLeft = drag.left - dx
}

const resize = new ResizeObserver(sync)
onMounted(async () => {
  await nextTick()
  if (canvas.value) resize.observe(canvas.value)
  jump()
})
onBeforeUnmount(() => resize.disconnect())
</script>
