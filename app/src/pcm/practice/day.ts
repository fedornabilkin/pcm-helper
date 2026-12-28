import type {Exercise, PracticeCourse, PracticeQuestion} from './course'

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

export interface PracticeDay {
  date: string
  rounds: Exercise[][]
  roundIndex: number
  answers: Record<string, string>
  stats: {mistakes: number, elapsed: number}[]
}

export function dateKey(date: Date): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function completedIds(allTasks: Exercise[], answers: Record<string, string>): Set<string> {
  const correct = (step: PracticeQuestion) => step.options.some(option => option.id === answers[step.id] && option.correct)
  const solved = allTasks.filter(task => correct(task) && (task.skill !== 'conflict' || correct(task.followUp)))
  return new Set(solved.map(task => task.id))
}

// Перелистываем серии по кругу, пока не найдём хотя бы одно нерешённое задание.
export function nextRoundIndex(day: PracticeDay, completed: Set<string>): number | undefined {
  for (let step = 1; step < day.rounds.length; step++) {
    const index = (day.roundIndex + step) % day.rounds.length
    if (day.rounds[index].some(task => !completed.has(task.id))) return index
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function count(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0
}

export function startPractice(course: PracticeCourse, value: unknown, date = dateKey(new Date())): PracticeDay {
  const {allTasks, createRounds, restoreRounds} = course
  const saved = isRecord(value) && (value.date === date || !('date' in value)) ? value : {}
  const restored = restoreRounds(saved.rounds)
  const rounds = restored ?? createRounds()
  const answers: Record<string, string> = {}
  if (isRecord(saved.answers)) {
    const stored = saved.answers
    const restoreAnswer = (step: PracticeQuestion) => {
      const option = step.options.find(item => item.id === stored[step.id])
      if (option) answers[step.id] = option.id
      return option?.correct
    }
    // Без даты можно перенести только ответы из сохранённой текущей серии.
    for (const task of saved.date === date ? allTasks : restored?.[0] ?? []) {
      if (restoreAnswer(task) && task.skill === 'conflict') restoreAnswer(task.followUp)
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
