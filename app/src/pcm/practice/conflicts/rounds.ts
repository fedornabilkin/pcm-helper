import {getConflictStrategy} from '@/pcm/conflictService'
import type {ConflictTask, PracticeCourse} from '../course'
import {shuffle} from '../day'
import {competitionScenes} from './competition'
import {avoidanceScenes} from './avoidance'
import {compromiseScenes} from './compromise'
import {collaborationScenes} from './collaboration'
import {accommodationScenes} from './accommodation'
import type {ConflictScene, Usage} from './scene'

const banks = {
  competition: competitionScenes, avoidance: avoidanceScenes, compromise: compromiseScenes,
  collaboration: collaborationScenes, accommodation: accommodationScenes,
}

const clues: Record<keyof typeof banks, string> = {
  competition: 'При соперничестве человек настаивает на своём вопреки возражениям. Кто здесь требует принять именно его решение?',
  avoidance: 'При избегании спор оставляют в стороне или берут паузу. Вопрос остался открытым или решение уже приняли?',
  compromise: 'При компромиссе уступают оба. От какой части своего исходного требования отказалась каждая сторона?',
  collaboration: 'При сотрудничестве выясняют, что важно каждому, и вместе меняют условия. Был ли здесь такой поиск?',
  accommodation: 'При приспособлении один человек уступает без встречного шага. Досталось ли другому всё, чего он хотел?',
}
const assessments = [
  {id: 'appropriate', label: 'Уместное применение', icon: 'fa-scale-balanced', check: 'Помогает ли такой выбор решить вопрос с учётом его цены для участников?'},
  {id: 'overuse', label: 'Злоупотребление', icon: 'fa-angles-up', check: 'Продолжают ли пользоваться этой стратегией даже тогда, когда она уже мешает?'},
  {id: 'underuse', label: 'Пренебрежение', icon: 'fa-angles-down', check: 'Был ли момент, когда эта стратегия пригодилась бы, но её не использовали?'},
] as const

const strategies = (Object.keys(banks) as (keyof typeof banks)[]).map(slug => {
  const strategy = getConflictStrategy(slug)
  if (!strategy) throw new Error('В справочнике нет стратегии ' + slug)
  return {slug, title: strategy.title, icon: strategy.icon}
})

function buildTask(strategy: typeof strategies[number], scene: ConflictScene): ConflictTask {
  return {
    id: scene.id, title: scene.title, skill: 'conflict',
    prompt: scene.prompt,
    situation: 'Какая стратегия проявилась в этой ситуации?',
    principle: 'Посмотрите, кто на чём настаивал, что изменилось после разговора и кто от чего отказался.',
    options: strategies.map(item => ({
      id: item.slug, label: item.title, icon: item.icon, correct: item.slug === strategy.slug,
      explanation: item.slug === strategy.slug ? scene.recognition : clues[item.slug],
    })),
    followUp: {
      id: scene.id + '-B',
      prompt: scene.continuation,
      situation: 'Как вы оцените применение стратегии «' + strategy.title + '» в продолжении истории?',
      principle: scene.hint,
      options: assessments.map(item => ({
        id: item.id, label: item.label, icon: item.icon, correct: item.id === scene.mode,
        explanation: item.id === scene.mode ? scene.explanation : item.check + ' ' + scene.hint,
      })),
    },
  }
}

const pools = strategies.map(strategy =>
  banks[strategy.slug].map(scene => ({task: buildTask(strategy, scene), mode: scene.mode})),
)
const allTasks = pools.flat().map(entry => entry.task)
const roundCount = pools[0].length
const byId = new Map(allTasks.map(task => [task.id, task]))

// В каждой серии есть все пять стратегий и все три варианта продолжения.
function createRounds(): ConflictTask[][] {
  const modes: Usage[] = shuffle(assessments.map(item => item.id))
  const remaining = shuffle(pools).map(pool => shuffle(pool))
  const rounds: ConflictTask[][] = []
  for (let index = 0; index < roundCount; index++) {
    const round = remaining.map((pool, offset) => {
      const mode = modes[(index + offset) % modes.length]
      const position = pool.findIndex(entry => entry.mode === mode)
      if (position < 0) throw new Error('Не хватает ситуаций для варианта ' + mode)
      return pool.splice(position, 1)[0].task
    })
    rounds.push(shuffle(round))
  }
  return shuffle(rounds)
}

function restoreRounds(saved: unknown): ConflictTask[][] | undefined {
  if (!Array.isArray(saved) || saved.length !== roundCount) return
  const seen = new Set<string>()
  const rounds: ConflictTask[][] = []
  for (const ids of saved) {
    if (!Array.isArray(ids) || ids.length !== pools.length) return
    const round: ConflictTask[] = []
    for (const id of ids) {
      const task = byId.get(id)
      if (!task || seen.has(id)) return
      seen.add(id)
      round.push(task)
    }
    rounds.push(round)
  }
  return rounds
}

export const conflictCourse = {
  key: 'pcm-conflict-practice', allTasks, roundCount, createRounds, restoreRounds,
} satisfies PracticeCourse
