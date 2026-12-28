import type {PracticeOption, PracticeTask} from './task'

export interface PracticeQuestion {
  id: string
  prompt: string
  principle: string
  situation: string
  options: PracticeOption[]
}

export interface ConflictTask extends PracticeQuestion {
  skill: 'conflict'
  title: string
  followUp: PracticeQuestion
}

export type Exercise = PracticeTask | ConflictTask

export interface PracticeCourse {
  key: string
  allTasks: Exercise[]
  roundCount: number
  createRounds: () => Exercise[][]
  restoreRounds: (value: unknown) => Exercise[][] | undefined
}
