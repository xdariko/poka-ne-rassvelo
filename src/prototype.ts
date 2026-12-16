import winterWindow from './assets/demo-winter-window.webp'

export type Choice = { label: string; next: SceneId }
export type SceneId = 'opening' | 'door' | 'open' | 'wait' | 'january'

export type Scene = {
  date: string
  tone: 'night' | 'hall' | 'morning'
  background?: string
  speaker?: string
  text: string
  choices?: Choice[]
  next?: SceneId
}

export const scenes: Record<SceneId, Scene> = {
  opening: {
    date: '31 декабря', tone: 'night',
    background: winterWindow,
    text: 'Свет из окна напротив падает на подоконник. На лестнице кто-то останавливается между этажами. Глеб прислушивается и ждёт, пока шаги повторятся.',
    next: 'door',
  },
  door: {
    date: '31 декабря', tone: 'hall', speaker: 'Голос за дверью',
    background: winterWindow,
    text: 'Глеб, ты дома?',
    choices: [
      { label: 'Открыть дверь', next: 'open' },
      { label: 'Остаться у двери и подождать, пока шаги стихнут', next: 'wait' },
    ],
  },
  open: {
    date: '31 декабря', tone: 'hall',
    background: winterWindow,
    text: 'Глеб открывает дверь. На площадку ложится полоска света.',
  },
  wait: {
    date: '31 декабря', tone: 'hall',
    background: winterWindow,
    text: 'Глеб ждёт. Свет в подъезде гаснет, и за дверью снова тихо.',
  },
  january: {
    date: '5 января', tone: 'morning', speaker: 'Глеб',
    text: 'Пять дней. Надо позвонить Роме.',
  },
}

export type Settings = { sound: boolean; effects: boolean; censorship: boolean }
