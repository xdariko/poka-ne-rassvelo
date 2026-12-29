import story from './before-v1/story.json'

export type Choice = { label: string; next: SceneId; requires?: string }
export type SceneId = string

export type SceneObject = {
  id: string
  label: string
  text: string
  outline: string
}

export type Scene = {
  date: string
  location: string
  tone: 'night' | 'black' | 'white'
  frame?: string
  objects?: SceneObject[]
  task?: string
  recall?: { after: string; text: string; frame?: string }
  title?: string
  inscription?: string
  cue?: boolean
  speaker?: string
  text: string
  choices?: Choice[]
  next?: SceneId
}

export const scenes = story.scenes as Record<SceneId, Scene>
export const firstScene = story.start

const illustrationFiles = import.meta.glob<string>('../assets/before-v1/**/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})

const illustrations = new Map(Object.entries(illustrationFiles).map(([path, url]) => {
  const filename = path.slice(path.lastIndexOf('/') + 1)
  return [filename.replace(/^\d{3}-/, '').replace(/\.webp$/, ''), url] as const
}))

export function illustration(frame: string | undefined) {
  return frame ? illustrations.get(frame) : undefined
}

export type Settings = { sound: boolean; effects: boolean; censorship: boolean }

export function displayText(text: string, censorship: boolean) {
  return censorship ? text.replace(/блядь/giu, '*****') : text
}
