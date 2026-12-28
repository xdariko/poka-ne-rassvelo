<template>
  <p v-if="!entries.length" class="journal__empty">Здесь появятся имена и слова, которые встретятся в истории.</p>
  <div v-else class="glossary">
    <div class="glossary__index">
      <input v-model="query" class="glossary__search" type="search" aria-label="Поиск по справочнику"
        placeholder="Найти имя или слово" />
      <div ref="list" class="glossary__list">
        <p v-if="!matches.length" class="glossary__empty">Совпадений нет</p>
        <template v-for="group in groups" :key="group.title">
          <h3 v-if="group.items.length" class="journal__caption">{{ group.title }}</h3>
          <button v-for="item in group.items" :key="item.name" type="button" class="glossary__item"
            :aria-current="item === active ? 'true' : undefined"
            @click="selected = item">{{ item.name }}</button>
        </template>
      </div>
    </div>
    <article v-if="active" :key="active.name" class="glossary__page" aria-live="polite">
      <div class="glossary__scene">
        <img v-if="art" :src="art" alt="" class="glossary__art" />
        <div class="glossary__heading">
          <div class="journal__caption">{{ active.character ? 'Персонаж' : 'Словарь' }} · Глава {{ active.scene.slice(8, 10) }}</div>
          <h3 class="glossary__name">{{ active.name }}</h3>
        </div>
      </div>
      <div class="glossary__content">
        <p>{{ active.description }}</p>
        <p v-for="note in updates" :key="note.after">{{ note.text }}</p>
        <blockquote v-if="excerpt" class="glossary__excerpt">{{ excerpt }}</blockquote>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch, onMounted, nextTick } from 'vue'
import { glossary, type Entry } from '../content/glossary'
import { illustration, scenes, displayText } from '../content/story'

const { seen, initial, censorship } = defineProps<{
  seen: ReadonlySet<string>
  initial?: Entry
  censorship: boolean
}>()
const query = shallowRef('')
const selected = shallowRef(initial)
const entries = computed(() => glossary.filter(item => seen.has(item.scene)))
const matches = computed(() => {
  const term = query.value.trim().toLowerCase().replaceAll('ё', 'е')
  return entries.value.filter(item => [item.name, item.match, item.character, item.description,
    ...(item.updates ?? []).filter(note => seen.has(note.after)).map(note => note.text),
  ].join(' ').toLowerCase().replaceAll('ё', 'е').includes(term))
})
const groups = computed(() => [
  { title: 'Персонажи', items: matches.value.filter(item => item.character) },
  { title: 'Словарь', items: matches.value.filter(item => !item.character) },
])
const active = computed(() => matches.value.find(item => item === selected.value) ?? matches.value[0])
const updates = computed(() => active.value?.updates?.filter(note => seen.has(note.after)))
const source = computed(() => active.value && scenes[active.value.scene])
const art = computed(() => {
  const portrait = active.value?.portrait
  return illustration(portrait && seen.has(portrait) ? scenes[portrait].frame : source.value?.frame)
})
const list = useTemplateRef('list')
function reveal() {
  list.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
onMounted(() => nextTick(reveal))
watch(active, reveal, { flush: 'post' })
const excerpt = computed(() => source.value && displayText(source.value.text, censorship))
</script>
