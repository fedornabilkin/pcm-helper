import {PCM_HINT_FILTERS} from '@/networker/entity/graph/pcmHint'
import {filterTaskBank} from './filterTaskBank'
import {channelTaskBank} from './channelTaskBank'
import {repairTaskBank} from './repairTaskBank'
import {styleTaskBank} from './styleTaskBank'
import type {PracticeTask} from './task'

const banks = [filterTaskBank, channelTaskBank, repairTaskBank, styleTaskBank]
export const roundCount = filterTaskBank.length
export const allTasks = banks.flat()
const byId = new Map<string, PracticeTask>(allTasks.map(task => [task.id, task]))

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

// Сдвигаем фильтры между навыками. За шесть серий каждый навык охватывает все фильтры.
function fillRounds(rounds: PracticeTask[][], pools: PracticeTask[][], filters: PracticeTask['filter'][]): PracticeTask[][] | undefined {
  while (rounds.length < roundCount) {
    const round: PracticeTask[] = []
    for (const [skill, pool] of pools.entries()) {
      const filter = filters[(rounds.length + skill) % filters.length]
      const index = pool.findIndex(task => task.filter === filter)
      if (index < 0) return
      round.push(pool.splice(index, 1)[0])
    }
    rounds.push(round)
  }
  return rounds
}

export function createRounds(): PracticeTask[][] {
  const rounds = fillRounds([], banks.map(bank => shuffle(bank)), shuffle(PCM_HINT_FILTERS).map(item => item.value))
  if (!rounds) throw new Error('В практикуме не хватает заданий для одного из фильтров')
  return rounds
}

export interface PracticeDay {
  date: string
  rounds: PracticeTask[][]
  roundIndex: number
  answers: Record<string, string>
  stats: {mistakes: number, elapsed: number}[]
}

export function dateKey(date: Date): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function completedIds(answers: Record<string, string>): Set<string> {
  const solved = allTasks.filter(task => task.options.some(option => option.id === answers[task.id] && option.correct))
  return new Set(solved.map(task => task.id))
}

// Перелистываем серии по кругу, пока не найдём хотя бы одно нерешённое задание.
export function nextRoundIndex(day: PracticeDay, completed: Set<string>): number | undefined {
  for (let step = 1; step < day.rounds.length; step++) {
    const index = (day.roundIndex + step) % day.rounds.length
    if (day.rounds[index].some(task => !completed.has(task.id))) return index
  }
}

function restoreRounds(saved: unknown): PracticeTask[][] | undefined {
  if (!Array.isArray(saved) || !saved.length || saved.length > roundCount) return
  const seen = new Set<string>()
  const rounds: PracticeTask[][] = []
  for (const ids of saved) {
    if (!Array.isArray(ids) || ids.length !== banks.length) return
    const round: PracticeTask[] = []
    for (const [index, id] of ids.entries()) {
      const task = byId.get(id)
      if (!task || !banks[index].includes(task) || seen.has(id)) return
      seen.add(id)
      round.push(task)
    }
    rounds.push(round)
  }
  // В старом формате остался только хвост плана. Продолжаем его с тем же сдвигом фильтров.
  if (rounds.length < roundCount) {
    const filters = [...new Set([...rounds.flat().map(task => task.filter), ...PCM_HINT_FILTERS.map(item => item.value)])]
    const missing = banks.map(bank => bank.filter(task => !seen.has(task.id)))
    return fillRounds(rounds, missing, filters)
  }
  return rounds
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function count(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0
}

export function startPractice(value: unknown, date = dateKey(new Date())): PracticeDay {
  const saved = isRecord(value) && (value.date === date || !('date' in value)) ? value : {}
  const restored = restoreRounds(saved.rounds)
  const rounds = restored ?? createRounds()
  const answers: Record<string, string> = {}
  if (isRecord(saved.answers)) {
    // Без даты можно перенести только ответы из сохранённой текущей серии.
    for (const task of saved.date === date ? allTasks : restored?.[0] ?? []) {
      const answer = saved.answers[task.id]
      if (typeof answer === 'string' && task.options.some(option => option.id === answer)) answers[task.id] = answer
    }
  }
  const counters = Array.isArray(saved.stats) ? saved.stats : [saved]
  const stats = rounds.map((_, index) => {
    const entry: unknown = restored && counters[index]
    return isRecord(entry) ? {mistakes: count(entry.mistakes), elapsed: count(entry.elapsed)} : {mistakes: 0, elapsed: 0}
  })
  const index = count(saved.roundIndex)
  return {date, rounds, roundIndex: restored && index < rounds.length ? index : 0, answers, stats}
}
