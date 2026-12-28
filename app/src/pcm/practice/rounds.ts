import {PCM_HINT_FILTERS} from '@/networker/entity/graph/pcmHint'
import {filterTaskBank} from './filterTaskBank'
import {channelTaskBank} from './channelTaskBank'
import {repairTaskBank} from './repairTaskBank'
import {styleTaskBank} from './styleTaskBank'
import type {PracticeTask} from './task'
import {shuffle} from './day'
import type {PracticeCourse} from './course'

const banks = [filterTaskBank, channelTaskBank, repairTaskBank, styleTaskBank]
export const roundCount = filterTaskBank.length
export const allTasks = banks.flat()
const byId = new Map<string, PracticeTask>(allTasks.map(task => [task.id, task]))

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

export const pcmCourse: PracticeCourse = {
  key: 'pcm-practice', allTasks, roundCount, createRounds, restoreRounds,
}
