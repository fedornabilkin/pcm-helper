export type Usage = 'appropriate' | 'overuse' | 'underuse'

export interface ConflictScene {
  id: `CF-${number}`
  title: string
  prompt: string
  recognition: string
  continuation: string
  mode: Usage
  hint: string
  explanation: string
}
