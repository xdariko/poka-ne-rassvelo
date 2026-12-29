// Coordinates use the same 480 × 270 artwork space as SceneSnow.
type Vent = { x: number; y: number; reach: number; rise: number; opacity: number; clip?: string }

const vents: Partial<Record<string, Vent>> = {
  'garages-pipe-day': { x: 421, y: 125, reach: -173, rise: 50, opacity: .13 },
  'garages-pipe-leaving': { x: 66, y: 106, reach: 211, rise: 46, opacity: .13 },
  'garages-roma': { x: 437, y: 119, reach: -145, rise: 48, opacity: .1,
    clip: 'M341 0H480V270H435L364 162L310 126Q344 83 341 0Z' },
  'garages-roma-calm': { x: 32, y: 112, reach: 108, rise: 48, opacity: .11,
    clip: 'M0 0H68Q54 51 98 110L48 172H0Z' },
}

// Cache an uneven translucent cloud. Each moving layer expands as it cools.
function createVapour() {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 128
  const ctx = sprite.getContext('2d')
  if (!ctx) return
  for (let i = 0; i < 22; i++) {
    const theta = i * 2.4
    const radius = 36 - i * .72
    const x = 64 + Math.cos(theta) * i * 1.65
    const y = 64 + Math.sin(theta) * i * 1.23
    const haze = ctx.createRadialGradient(x, y, 0, x, y, radius)
    haze.addColorStop(0, 'rgba(248,248,248,.26)')
    haze.addColorStop(1, 'rgba(248,248,248,0)')
    ctx.fillStyle = haze
    ctx.fillRect(0, 0, 128, 128)
  }
  return sprite
}

let vapour: HTMLCanvasElement | undefined

export function prepareSteam(frame: string) {
  const vent = vents[frame]
  if (!vent) return
  const sprite = vapour ??= createVapour()
  if (!sprite) return
  const clip = vent.clip && new Path2D(vent.clip)
  return (ctx: CanvasRenderingContext2D, time: number) => {
    ctx.save()
    if (clip) ctx.clip(clip)
    for (let i = 0; i < 42; i++) {
      const phase = i * 2.4
      const age = (time / (5.6 + Math.sin(phase) * .65) + i / 42) % 1
      const swirl = Math.sin(time * 1.4 + phase)
      const x = vent.x + vent.reach * age ** 1.32 + age * 10 * swirl
      const y = vent.y - vent.rise * Math.sqrt(age) + age * (22 * Math.cos(phase) + 10 * swirl)
      const size = 10 + age * (86 + 15 * Math.cos(phase))
      ctx.globalAlpha = vent.opacity * Math.min(1, age * 16) * (1 - age ** 2)
      ctx.drawImage(sprite, x - size * .72, y - size * .5, size * 1.44, size)
    }
    ctx.restore()
  }
}

