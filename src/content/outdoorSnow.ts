// Coordinates match windowPanes.ts (480 × 270). Trace the air behind foreground silhouettes.
const full = 'M0 0H480V270H0Z'
const rail = 'M0 0H480V234H0Z'
const lighter = 'M0 0H480V234H411Q392 212 369 215C342 197 349 161 316 145Q291 106 269 124Q263 131 248 132Q243 134 243 141'
const fingers = 'L225 142V157Q193 167 201 192Q193 204 201 220Q198 224 198 234H0Z'
const cuppedHands = 'M0 0H480V270Q454 243 430 243Q398 207 376 210C347 199 354 162 319 135Q308 118 296 105Q327 89 310 66L298 62Q292 43 243 46Q241 24 217 36L190 41Q166 61 149 72C115 105 130 129 101 154Q80 154 46 187Q23 189 0 220Z M164 228L193 201L196 248L205 270H162Z'
const phone = 'M0 0H480V270H247Q267 259 305 248L350 123Q356 97 336 91Q364 19 307 16Q250 0 232 74Q149 95 101 188Q53 198 0 247Z'
const roma = 'M0 0H206Q144 47 192 109Q130 123 126 165Q53 181 35 270H0Z M297 0H480V270H356Q352 225 338 212Q343 190 288 151C345 112 378 45 297 0Z'
const camera = 'M0 0H480V270H111L103 237Q137 202 127 182Q156 111 131 101L125 65Q90 31 51 84Q20 88 0 132Z'
// Both men are under the canopy. Keep the open stairwell clear as well.
const entrance = 'M0 0H480V270H342L348 202L345 134Q386 97 327 58Q289 21 274 30H160L144 97L129 191L130 270H0Z M174 270L181 225H298L285 252L312 270Z'

// Wind is horizontal travel per unit of fall. Negative values blow the flame to the left.
type OutdoorSnow = { mask: string; wind: number; count: number }
const yard = { mask: full, wind: -.42, count: 540 }
const glance = { mask: phone, wind: -.42, count: 260 }
const garages = { mask: full, wind: -.7, count: 380 }
const tracks = { mask: full, wind: -.7, count: 96 }
const shielded = { mask: cuppedHands, wind: -1.65, count: 540 }

export const outdoorSnow: Partial<Record<string, OutdoorSnow>> = {
  'home-balcony-day': { mask: rail, wind: -.85, count: 720 },
  'home-window-snowflake': { mask: full, wind: -.85, count: 360 },
  'balcony-lighter-lit': { mask: lighter + 'L238 104H232L226 140' + fingers, wind: -.85, count: 720 },
  'balcony-lighter-wind': { mask: lighter + 'L172 133L201 148L225 151' + fingers, wind: -2.35, count: 720 },
  'balcony-lighter-out': { mask: lighter + fingers, wind: -1.9, count: 720 },
  'balcony-lighter-shielded': shielded,
  'balcony-cigarette-lit': shielded,

  'garages-pipe-day': garages,
  'vetrov-gate-day': garages,
  'garages-roma': { ...garages, mask: roma },
  'garages-roma-calm': { ...garages, mask: 'M0 0H82Q28 43 65 104L0 127Z M237 0H480V270H311Q300 203 255 170L193 145Q261 55 237 0Z' },
  'vetrov-two-tracks': tracks,
  'vetrov-gate-tracks': tracks,
  'vetrov-photo-wide': { ...tracks, mask: camera },
  'vetrov-photo-crops': { ...tracks, count: 50 },
  'garages-pipe-leaving': garages,

  'komsomolskaya-yard-night': yard,
  'mikhailych-taiga-walk': yard,
  'komsomolskaya-phone': glance,
  'komsomolskaya-upper-windows': yard,
  'komsomolskaya-phone-nine': glance,
  'komsomolskaya-entry': { ...yard, mask: entrance },
}
