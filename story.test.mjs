import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { basename } from 'node:path'
import { annotate, glossary } from './src/content/glossary.ts'
import { buildTree } from './src/content/storyTree.ts'

const { start, scenes } = JSON.parse(readFileSync(new URL('./src/content/before-v1/story.json', import.meta.url)))
const entries = Object.entries(scenes)
const targets = scene => scene.choices?.map(choice => choice.next) ?? (scene.next ? [scene.next] : [])

test('each step is manual and each illustration exists', () => {
  const files = readdirSync(new URL('./src/assets/before-v1/', import.meta.url), { recursive: true })
  const frames = new Set(files.filter(file => file.endsWith('.webp'))
    .map(file => basename(file, '.webp').replace(/^\d{3}-/, '')))
  for (const [id, scene] of entries) {
    assert(!('duration' in scene || 'frameSequence' in scene), id)
    assert(scene.text.trim() || scene.title, id)
    if (scene.frame) assert(frames.has(scene.frame), id)
    if (scene.recall?.frame) assert(frames.has(scene.recall.frame), id)
    if (scene.next) assert(!scene.choices, id)
    if (scene.choices) assert(scene.choices.filter(choice => !choice.requires).length >= 2, id)
    if (scene.task) assert(scene.objects?.length && scene.next, id)
    if (scene.objects) assert(scene.frame && scene.objects.length && !scene.choices, id)
  }
})

test('all scenes are reachable and have a route out, including retry loops', () => {
  const parents = new Map(entries.map(([id]) => [id, []]))
  for (const [id, scene] of entries) {
    for (const next of targets(scene)) {
      assert(scenes[next], id + ' → ' + next)
      parents.get(next).push(id)
    }
  }
  const reachable = new Set([start])
  for (const id of reachable) for (const next of targets(scenes[id])) reachable.add(next)
  assert.deepEqual(reachable, new Set(parents.keys()))
  const canFinish = new Set(entries.filter(([, scene]) => !targets(scene).length).map(([id]) => id))
  assert.deepEqual([...canFinish], ['after-day-4'])
  for (const id of canFinish) for (const prev of parents.get(id)) canFinish.add(prev)
  assert.deepEqual(canFinish, reachable)
})

test('inspection outlines enclose an area within the illustration', () => {
  for (const [, scene] of entries) {
    for (const { id, outline } of scene.objects ?? []) {
      const points = outline.split(' ').map(pair => pair.split(',').map(Number))
      assert(points.length >= 3, id)
      let area = 0
      for (const [index, point] of points.entries()) {
        assert(point.length === 2 && point.every(n => n >= 0 && n <= 100), id)
        const [x, y] = points.at(index - 1)
        area += x * point[1] - y * point[0]
      }
      assert(Math.abs(area) > 0, id)
    }
  }
})

test('observations and later reactions refer to reachable, distinct IDs', () => {
  const ids = new Set(Object.keys(scenes))
  for (const [, scene] of entries) {
    for (const item of scene.objects ?? []) {
      assert(item.id && item.text.trim() && item.label.trim() && !ids.has(item.id), item.id)
      ids.add(item.id)
    }
  }
  // Explore both taking and skipping the optional object relevant to each condition.
  for (const [id, scene] of entries) {
    const conditions = [scene.recall?.after, ...(scene.choices ?? []).map(choice => choice.requires)]
    for (const condition of conditions.filter(Boolean)) {
      assert(ids.has(condition), condition)
      const pending = new Set([start])
      const found = new Set()
      for (const state of pending) {
        const node = state.replace(/^\+/, '')
        const step = scenes[node]
        const seen = state.startsWith('+') || node === condition
        if (node === id) found.add(seen)
        const canInspect = step.objects?.some(item => item.id === condition)
        for (const next of targets(step)) {
          if (!seen && !(canInspect && step.task)) pending.add(next)
          if (seen || canInspect) pending.add('+' + next)
        }
      }
      assert.equal(found.size, 2, id + ' / ' + condition)
    }
  }
})

test('glossary links preserve the original line and refer to existing scenes', () => {
  assert.equal(new Set(glossary.map(item => item.name)).size, glossary.length)
  for (const item of glossary) {
    const scene = scenes[item.scene]
    assert(scene, item.name)
    if (item.portrait) assert(scenes[item.portrait]?.frame, item.name)
    for (const note of item.updates ?? []) assert(scenes[note.after], item.name)
    if (item.match) {
      const parts = annotate(scene.text, item.scene)
      assert.equal(parts.find(part => part.entry === item)?.text, item.match)
      assert.equal(parts.map(part => part.text).join(''), scene.text)
    } else {
      assert(scene.title || scene.speaker === item.character, item.name)
    }
  }
  assert.deepEqual(annotate('Глеб', start), [{ text: 'Глеб' }])
})

test('the tree only shows inspected objects, unlocked choices and witnessed consequences', () => {
  for (const [id, scene] of entries) {
    const node = seen => buildTree([id], seen, scenes)[0].nodes[0]
    const before = node(new Set())
    if (scene.objects) {
      assert.deepEqual(before.objects, [])
      assert.deepEqual(node(new Set([scene.objects[0].id])).objects, [scene.objects[0]])
    }
    if (scene.recall) {
      assert.equal(before.text, scene.text)
      assert.equal(before.reason, undefined)
      const later = node(new Set([scene.recall.after]))
      assert.equal(later.text, scene.recall.text)
      assert(later.reason, id)
    }
    for (const [i, choice] of (scene.choices ?? []).entries()) {
      assert.equal(before.choices[i].label, choice.requires ? undefined : choice.label)
      assert.equal(before.choices[i].selected, false)
      const seen = new Set([id, choice.next, choice.requires])
      const [decision, result] = buildTree([id, choice.next], seen, scenes)[0].nodes
      assert.deepEqual(decision.choices.filter(item => item.selected), [{ label: choice.label, selected: true }])
      assert(result.response && result.current)
    }
  }
})

test('the tree retains both attempts after a retry and one selected option at a merge', () => {
  const trail = [
    'chapter-03-023', 'chapter-03-report', 'chapter-03-door',
    'chapter-03-023', 'chapter-03-report', 'chapter-03-024',
    'chapter-04-012', 'chapter-04-note', 'chapter-04-note-answer', 'chapter-04-013',
  ]
  const seen = new Set([...trail, ...scenes['chapter-03-023'].objects.map(item => item.id)])
  const [third, fourth] = buildTree(trail, seen, scenes)
  assert.deepEqual(third.nodes.filter(node => node.retry).map(node => node.id), ['chapter-03-door'])
  assert.deepEqual(third.nodes.filter(node => node.choices).map(node => node.choices.findIndex(c => c.selected)), [0, 1])
  assert.deepEqual(fourth.nodes[0].choices.map(c => c.selected), [false, false, true])
  assert.equal(fourth.nodes.at(-1).id, 'chapter-04-013')
})
