import type {ConflictConsequences, ConflictStrategy} from '@/pcm/entity/conflict'

type ConsequenceData = Pick<ConflictConsequences, 'example' | 'effects'>
type StrategyData = Omit<ConflictStrategy, 'slug' | 'consequences'> & {
  name: string
  overuse: ConsequenceData
  underuse: ConsequenceData
}

export function buildConflictStrategy({name, overuse, underuse, ...fields}: StrategyData): ConflictStrategy {
  return {
    ...fields,
    slug: name,
    consequences: [
      {title: 'Злоупотребление', icon: 'fa-angles-up', ...overuse},
      {title: 'Пренебрежение', icon: 'fa-angles-down', ...underuse},
    ],
  }
}
