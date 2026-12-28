export interface ConflictConsequences {
  title: string
  icon: string
  example: string
  effects: {title: string, detail: string}[]
}

export interface ConflictStrategy {
  slug: string
  title: string
  icon: string
  summary: string
  description: string
  when: string
  dialogue: string[]
  outcome: string
  consequences: [ConflictConsequences, ConflictConsequences]
  question: string
}
