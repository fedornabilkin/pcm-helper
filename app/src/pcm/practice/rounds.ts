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
export function createRounds(): PracticeTask[][] {
  const pools = banks.map(bank => shuffle(bank))
  const filters = shuffle(PCM_HINT_FILTERS)
  return Array.from({length: roundCount}, (_, round) => pools.map((pool, skill) => {
    const filter = filters[(round + skill) % filters.length].value
    const index = pool.findIndex(task => task.filter === filter)
    if (index < 0) throw new Error('В практикуме не хватает заданий для фильтра ' + filter)
    return pool.splice(index, 1)[0]
  }))
}

export interface PracticeProgress {
  rounds: string[][]
  answers: Record<string, string>
  mistakes: number
  elapsed: number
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
  return rounds
}

export function startPractice(value: unknown) {
  const saved = value && typeof value === 'object' ? value : {}
  const restored = restoreRounds('rounds' in saved ? saved.rounds : null)
  const answers: Record<string, string> = {}
  if (restored && 'answers' in saved && saved.answers && typeof saved.answers === 'object') {
    const savedAnswers = new Map(Object.entries(saved.answers))
    for (const task of restored[0]) {
      const answer: unknown = savedAnswers.get(task.id)
      if (typeof answer === 'string' && task.options.some(option => option.id === answer)) answers[task.id] = answer
    }
  }
  const count = (value: unknown) => restored && typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0
  return {
    rounds: restored ?? createRounds(),
    answers,
    mistakes: 'mistakes' in saved ? count(saved.mistakes) : 0,
    elapsed: 'elapsed' in saved ? count(saved.elapsed) : 0,
  }
}
