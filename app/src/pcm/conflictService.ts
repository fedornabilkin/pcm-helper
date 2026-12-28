import {buildConflictStrategy} from './builder/conflict'
import type {ConflictStrategy} from './entity/conflict'
import competition from './data/conflict/competition.json'
import avoidance from './data/conflict/avoidance.json'
import compromise from './data/conflict/compromise.json'
import collaboration from './data/conflict/collaboration.json'
import accommodation from './data/conflict/accommodation.json'

export const conflictStrategies = [
  competition, avoidance, compromise, collaboration, accommodation,
].map(buildConflictStrategy)

export function getConflictStrategy(slug: string): ConflictStrategy | undefined {
  return conflictStrategies.find(strategy => strategy.slug === slug)
}
