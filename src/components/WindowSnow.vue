<template>
  <canvas v-if="panes && !reducedMotion" ref="canvas" class="window-snow"
    width="1440" height="810" aria-hidden="true" />
</template>

<script setup lang="ts">
import { computed, onUnmounted, shallowRef, useTemplateRef, watchPostEffect } from 'vue'
import { windowPanes } from '../content/windowPanes'

const { frame, paused } = defineProps<{ frame: string; paused: boolean }>()
const canvas = useTemplateRef('canvas')
const panes = computed(() => windowPanes[frame])
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const reducedMotion = shallowRef(motion.matches)
function updateMotion() {
  reducedMotion.value = motion.matches
}
motion.addEventListener('change', updateMotion)
onUnmounted(() => motion.removeEventListener('change', updateMotion))

// Keep the same snowfall through dialogue and cuts to another angle of the room.
function createSnow() {
  return Array.from({ length: 950 }, () => {
    const depth = Math.random() ** 2
    return {
      x: Math.random() * 480,
      y: Math.random() * 270,
      radius: .26 + depth * .59,
      speed: 13 + depth * 32 + Math.random() * 8,
      phase: Math.random() * 2 * Math.PI,
      opacity: .31 + depth * .34 + Math.random() * .24,
    }
  })
}

// Reject flakes far from the glass before drawing. The full path still clips every edge.
function prepareGlass(path: Path2D) {
  const grid = document.createElement('canvas')
  grid.width = 121
  grid.height = 68
  const ctx = grid.getContext('2d')
  if (!ctx) return
  ctx.scale(.25, .25)
  ctx.translate(1, 1)
  ctx.fill(path)
  ctx.lineWidth = 4
  ctx.stroke(path)
  const pixels = ctx.getImageData(0, 0, grid.width, grid.height).data
  let area = 0
  for (let i = 3; i < pixels.length; i += 4) area += pixels[i] / 255
  return {
    // Smaller, slower flakes for distant windows.
    scale: .58 + .42 * Math.min(1, area / 2800),
    visible: (x: number, y: number) => pixels[4 * (Math.floor(y / 4) * grid.width + Math.floor(x / 4)) + 3],
  }
}

let flakes: ReturnType<typeof createSnow> | undefined
let elapsed = 0

watchPostEffect(onCleanup => {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx || !panes.value || paused) return

  const mask = new Path2D(panes.value)
  const glass = prepareGlass(mask)
  if (!glass) return
  flakes ??= createSnow()
  const snow = flakes
  let previous = 0
  let request = 0
  const draw = (now: number) => {
    request = requestAnimationFrame(draw)
    if (previous && now - previous < 30) return
    // A background tab can resume after minutes without a single animation frame.
    const delta = previous ? Math.min((now - previous) / 1000, .08) : 0
    previous = now
    const step = delta * glass.scale
    elapsed += step
    const wind = -.22 + .12 * Math.sin(elapsed * .7)
    ctx.clearRect(0, 0, 480, 270)
    ctx.save()
    ctx.clip(mask)
    for (const flake of snow) {
      const sway = Math.sin(elapsed * 1.6 + flake.phase)
      flake.x = (flake.x + step * (wind * flake.speed + sway * 5) + 482) % 482
      flake.y = (flake.y + step * flake.speed) % 272
      if (!glass.visible(flake.x, flake.y)) continue
      const radius = flake.radius * glass.scale
      ctx.globalAlpha = flake.opacity
      ctx.beginPath()
      ctx.ellipse(flake.x - 1, flake.y - 1, radius, radius * 1.35, -wind, 0, 2 * Math.PI)
      ctx.fill()
    }
    ctx.restore()
  }

  ctx.setTransform(3, 0, 0, 3, 0, 0)
  ctx.fillStyle = '#fff'
  draw(performance.now())
  onCleanup(() => cancelAnimationFrame(request))
})
</script>
