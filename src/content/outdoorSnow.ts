// Coordinates match windowPanes.ts (480 × 270). Trace the air behind foreground silhouettes.
const full = 'M0 0H480V270H0Z'
const rail = 'M0 0H480V234H0Z'
const lighter = 'M0 0H480V234H411Q392 212 369 215C342 197 349 161 316 145Q291 106 269 124Q263 131 248 132Q243 134 243 141'
const fingers = 'L225 142V157Q193 167 201 192Q193 204 201 220Q198 224 198 234H0Z'
const cuppedHands = 'M0 0H480V270Q454 243 430 243Q398 207 376 210C347 199 354 162 319 135Q308 118 296 105Q327 89 310 66L298 62Q292 43 243 46Q241 24 217 36L190 41Q166 61 149 72C115 105 130 129 101 154Q80 154 46 187Q23 189 0 220Z M164 228L193 201L196 248L205 270H162Z'
const phone = 'M0 0H480V270H223Q253 250 308 231L348 115Q350 99 329 94L337 55Q341 25 308 23L265 16Q243 13 233 42L221 75Q170 82 110 175Q64 174 0 244Z'
const roma = 'M0 0H206Q144 47 192 109Q130 123 126 165Q53 181 35 270H0Z M297 0H480V270H356Q352 225 338 212Q343 190 288 151C345 112 378 45 297 0Z'
// Both men are under the canopy. Keep the open stairwell clear as well.
const entrance = 'M0 0H480V270H0Z M176 49V201H351V49Z'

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
  'garages-roma-calm': { ...garages, wind: .7, mask: 'M0 0H82Q28 43 65 104L0 127Z M237 0H480V270H311Q300 203 255 170L193 145Q261 55 237 0Z' },
  'vetrov-two-tracks': tracks,
  'vetrov-gate-tracks': tracks,
  'garages-pipe-leaving': { ...garages, wind: .7 },

  'bus-station-exterior': { mask: full, wind: -.22, count: 260 },
  'komsomolskaya-yard-night': yard,
  'mikhailych-taiga-walk': yard,
  'komsomolskaya-phone': glance,
  'komsomolskaya-message': glance,
  'komsomolskaya-wait': { ...yard, mask: 'M0 0H170Q92 12 111 90Q51 76 39 176L0 251Z M209 0H480V270H248L221 179L235 107L240 56Z' },
  'komsomolskaya-upper-windows': yard,
  'komsomolskaya-phone-nine': glance,
  'mikhailych-taiga-return': { ...yard, mask: 'M0 0H149L117 29L76 54L41 95L12 211L0 222Z M218 0H480V152L434 147L407 166L341 131L250 149L237 110L211 94Z' },
  'komsomolskaya-entry': { ...yard, mask: entrance },
}
