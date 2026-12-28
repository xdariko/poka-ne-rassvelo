import type { Scene } from './story'

const titles: Record<string, string> = {
  'chapter-01-002': 'Пятый этаж',
  'chapter-01-004-2': 'Фотография на кухне',
  'chapter-02-004': 'Будильник',
  'chapter-02-005': 'Подъём',
  'chapter-02-006': 'Снова под одеяло',
  'chapter-02-037': 'Контейнер в холодильнике',
  'chapter-02-056-2': 'На столе у Глеба',
  'chapter-02-071': 'Стук в дверь',
  'chapter-02-072': 'Конверт',
  'chapter-02-075': 'У глазка',
  'chapter-03-005-2': 'Ботинки вахтовика',
  'chapter-03-011-b-open-2': 'За порогом комнаты',
  'chapter-03-023': 'Вид от плиты',
  'chapter-03-024': 'Уточнение свидетеля',
  'chapter-03-034': 'Телефон на кухне',
  'chapter-03-035': 'Звонок мамы',
  'chapter-03-036': 'Зелёная кнопка',
  'chapter-03-044': 'Красная кнопка',
  'chapter-03-door': 'Вопрос о пороге',
  'chapter-03-report': 'Запись в протоколе',
  'chapter-03-stairs': 'Вопрос о лестнице',
  'chapter-04-011': 'На столе в буфете',
  'chapter-04-012': 'Обед с Тоней',
  'chapter-04-013': 'Картошка для Тони',
  'chapter-04-015': 'Ответ Тони',
  'chapter-04-022': 'У кипятильника',
  'chapter-04-040': 'Тост',
  'chapter-04-044': 'После праздника',
  'chapter-04-note': '«Суп Ким»',
  'chapter-04-soup': 'Предложение Глеба',
  'chapter-05-017': 'Следы у ворот',
  'chapter-05-024': 'Разговор у гаража',
  'chapter-05-025': 'Обе дорожки',
  'chapter-05-029': 'Обратная дорога',
  'chapter-05-square': 'Квадраты у створки',
  'chapter-05-thanks': 'Благодарность Роме',
  'chapter-06-004': 'Два снимка',
  'chapter-06-005': 'Снимки совпали',
  'chapter-06-012': 'Телефонная выписка',
  'chapter-06-038': 'Разговор с Лидой',
  'chapter-06-039': 'Вопрос о гараже',
  'chapter-06-041': 'Воспоминание Лиды',
  'chapter-06-absent': 'Прикрытый снимок',
  'chapter-06-calls': 'Звонки по полминуты',
  'chapter-06-plans': 'Планы Димы',
  'chapter-06-present': 'Где пятка?',
  'chapter-06-report': 'Когда появились следы?',
  'chapter-07-022': 'Чай в машине',
  'chapter-07-037': 'Как согреться',
  'chapter-07-038': 'Чай для Ромы',
  'chapter-07-041': 'Рома о снимках',
  'chapter-07-044': 'Разговор о следах',
  'chapter-07-050': 'Человек у гаражей',
  'chapter-07-061': 'Печка',
  'chapter-07-heater': 'Тёплый воздух',
  'chapter-08-035': 'Остывший ужин',
  'chapter-08-046': 'Двор на Комсомольской',
  'chapter-08-050': 'Сообщение Роме',
  'chapter-08-057-b': 'Почтовые ящики',
  'chapter-08-message': 'Черновик',
  'chapter-08-morning': 'До утра',
}

const reasons: Record<string, string> = {
  'chapter-04-note': 'Шутка про записку на супе',
  'birthday-hand': 'Осмотр кружки Степаныча',
  'chapter-05-thanks': 'Благодарность Роме у гаража',
  'chapter-05-answer': 'Разговор у гаража после благодарности',
  'chapter-06-bread': 'Вопрос о коротких звонках',
  'chapter-07-heater': 'Глеб направил печку на Рому',
}

export function buildTree(trail: readonly string[], seen: ReadonlySet<string>, scenes: Record<string, Scene>) {
  const chapters = new Map<string, ReturnType<typeof makeNode>[]>()
  function makeNode(id: string, index: number, first: boolean) {
    const scene = scenes[id]
    const next = trail[index + 1]
    const response = index > 0 && !!scenes[trail[index - 1]].choices
    const retry = response && !!next && trail.lastIndexOf(next, index) >= 0
    const recall = scene.recall && seen.has(scene.recall.after) ? scene.recall : undefined
    const objects = scene.objects?.filter(item => seen.has(item.id))
    const choices = scene.choices?.map(choice => ({
      label: !choice.requires || seen.has(choice.requires) ? choice.label : undefined,
      // Looking up the destination in 'seen' would mark both arms when two paths merge.
      selected: choice.next === next,
    }))
    return {
      index, id, first, response, retry, choices, objects, total: scene.objects?.length,
      title: titles[id] ?? scene.title ?? (scene.location || scene.date),
      text: recall?.text ?? scene.text,
      reason: recall && reasons[recall.after],
      current: index === trail.length - 1,
    }
  }

  trail.forEach((id, index) => {
    // The four closing date cards belong to the end of chapter 8.
    const chapter = id.startsWith('after-day-') ? '08' : id.slice(8, 10)
    const nodes = chapters.get(chapter) ?? []
    const node = makeNode(id, index, !nodes.length)
    if (node.first || node.current || node.response || node.choices || node.objects || node.reason || !scenes[id].next) {
      nodes.push(node)
    }
    chapters.set(chapter, nodes)
  })
  return Array.from(chapters, ([number, nodes]) => ({ number, nodes }))
}
