import {PCM_HINT_FILTERS, type PcmHintFilter} from '@/networker/entity/graph/pcmHint'

export const skills = {
  filter: {label: 'Наблюдение', icon: 'fa-filter'},
  channel: {label: 'Канал', icon: 'fa-tower-cell'},
  repair: {label: 'Восстановление', icon: 'fa-wrench'},
  style: {label: 'Формат', icon: 'fa-people-arrows'},
} as const

export type Skill = keyof typeof skills

interface Scene {
  id: `PCM-${number}`
  filter: PcmHintFilter
  title: string
  prompt: string
  principle: string
}

export interface PracticeOption {
  id: string
  label: string
  icon?: string
  correct: boolean
  explanation: string
}

export interface PracticeTask extends Scene {
  skill: Skill
  situation: string
  options: PracticeOption[]
}

export const perceptions: Record<PcmHintFilter, string> = {
  logic: 'мысли и факты',
  persistent: 'мнения и убеждения',
  soulful: 'чувства и отношения',
  dreamer: 'воображаемые действия',
  rebel: 'спонтанная реакция',
  activist: 'действия',
}

export function observation({feedback, ...scene}: Scene & {feedback: Record<PcmHintFilter, string>}): PracticeTask {
  return {
    ...scene,
    skill: 'filter',
    situation: 'Какой фильтр восприятия лучше всего слышен в этой реплике?',
    options: PCM_HINT_FILTERS.map(({value, label}) => ({
      id: value,
      label: label + ' · ' + perceptions[value],
      correct: value === scene.filter,
      explanation: feedback[value],
    })),
  }
}

type Choice = [label: string, explanation: string]

interface Decision extends Scene {
  situation: string
  answer: Choice
  alternatives: [Choice, Choice, Choice]
}

export function decisions(skill: Exclude<Skill, 'filter'>, scenes: Decision[]): PracticeTask[] {
  return scenes.map(({answer, alternatives, ...scene}) => ({
    ...scene,
    skill,
    options: [answer, ...alternatives].map(([label, explanation], index) => ({
      id: String(index), label, explanation, correct: index === 0,
    })),
  }))
}
