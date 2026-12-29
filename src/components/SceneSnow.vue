<template>
  <canvas v-if="path && !reducedMotion" ref="canvas" class="scene-snow"
    width="1440" height="810" aria-hidden="true" />
</template>

<script setup lang="ts">
import { computed, onUnmounted, shallowRef, useTemplateRef, watchPostEffect } from 'vue'
import { prepareSteam } from '../content/steam'
import { outdoorSnow } from '../content/outdoorSnow'
import { windowPanes } from '../content/windowPanes'

const { frame, paused } = defineProps<{ frame: string; paused: boolean }>()
const canvas = useTemplateRef('canvas')
const outdoor = computed(() => outdoorSnow[frame])
const path = computed(() => outdoor.value?.mask ?? windowPanes[frame])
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
      drift: .8 + Math.random() * .4,
      speed: 13 + depth * 32 + Math.random() * 8,
      phase: Math.random() * 2 * Math.PI,
      opacity: .31 + depth * .34 + Math.random() * .24,
    }
  })
}

// Reject flakes outside the mask before drawing. The full path still clips every edge.
function prepareMask(path: Path2D) {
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

// A soft edge keeps wind-blown flakes from looking like white lines across the artwork.
function createFlake() {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 24
  const ctx = sprite.getContext('2d')
  if (!ctx) return
  const gradient = ctx.createRadialGradient(12, 12, 0, 12, 12, 12)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(.35, '#fffc')
  gradient.addColorStop(1, '#fff0')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 24, 24)
  return sprite
}

let flakes: ReturnType<typeof createSnow> | undefined
let elapsed = 0

watchPostEffect(onCleanup => {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx || !path.value || paused) return

  const mask = new Path2D(path.value)
  const steam = prepareSteam(frame)
  const outside = outdoor.value
  const coverage = prepareMask(mask)
  if (!coverage) return
  const sprite = outside ? createFlake() : undefined
  const scale = outside ? 1 : coverage.scale
  const breeze = outside?.wind ?? -.22
  flakes ??= createSnow()
  const snow = outside ? flakes.slice(0, outside.count) : flakes
  let previous = 0
  let request = 0
  const draw = (now: number) => {
    request = requestAnimationFrame(draw)
    if (previous && now - previous < 30) return
    // A background tab can resume after minutes without a single animation frame.
    const delta = previous ? Math.min((now - previous) / 1000, .08) : 0
    previous = now
    const step = delta * scale
    elapsed += step
    const wind = breeze + Math.sin(elapsed * .7) * (.1 + Math.abs(breeze) * .15)
    const gust = Math.abs(wind)
    ctx.clearRect(0, 0, 480, 270)
    ctx.save()
    steam?.(ctx, elapsed)
    ctx.clip(mask)
    for (const flake of snow) {
      const sway = Math.sin(elapsed * 1.6 + flake.phase)
      const drift = outside ? wind * flake.drift + sway * .16 : wind
      flake.x = (flake.x + step * (drift * flake.speed + sway * 5) + 482) % 482
      flake.y = (flake.y + step * flake.speed) % 272
      if (!coverage.visible(flake.x, flake.y)) continue
      const radius = flake.radius * scale
      const x = flake.x - 1
      const y = flake.y - 1
      if (sprite) {
        // Align the streak with this flake's velocity. Fast nearby flakes leave longer trails.
        const tilt = drift + sway * 5 / flake.speed
        const length = radius * (1.7 + gust * flake.speed / 34)
        const width = radius * 1.35
        ctx.globalAlpha = flake.opacity * (.91 - gust * .1)
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(Math.atan(-tilt))
        ctx.drawImage(sprite, -width, -length, 2 * width, 2 * length)
        ctx.restore()
      } else {
        ctx.globalAlpha = flake.opacity
        ctx.beginPath()
        ctx.ellipse(x, y, radius, radius * 1.35, -wind, 0, 2 * Math.PI)
        ctx.fill()
      }
    }
    ctx.restore()
  }

  ctx.setTransform(3, 0, 0, 3, 0, 0)
  ctx.fillStyle = '#fff'
  draw(performance.now())
  onCleanup(() => cancelAnimationFrame(request))
})
</script>
