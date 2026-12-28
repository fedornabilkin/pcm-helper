import {computed, onBeforeUnmount, onMounted, ref} from 'vue'
import {useLocalStore} from '@/core/composable/store/localStore'
import {parseJsonOrFallback} from '@/core/json/safeJson'
import {completedIds, dateKey, nextRoundIndex, startPractice} from './day'
import type {PracticeCourse} from './course'
import type {PracticeOption} from './task'

export function usePracticeDay(course: PracticeCourse) {
  const progressKey = course.key + '-progress'
  const {state: stored, save} = useLocalStore(progressKey)
  const day = ref(startPractice(course, stored.value))
  const tasks = computed(() => day.value.rounds[day.value.roundIndex])
  const stats = computed(() => day.value.stats[day.value.roundIndex])
  const completed = computed(() => completedIds(course.allTasks, day.value.answers))
  const isFinished = computed(() => tasks.value.every(task => completed.value.has(task.id)))
  const nextRound = computed(() => nextRoundIndex(day.value, completed.value))
  const nextCount = computed(() => {
    const index = nextRound.value
    return index === undefined ? 0 : day.value.rounds[index].filter(task => !completed.value.has(task.id)).length
  })
  function firstPending() {
    const unfinished = tasks.value.findIndex(task =>
      task.skill === 'conflict' && day.value.answers[task.id] && !completed.value.has(task.id),
    )
    return unfinished < 0 ? tasks.value.findIndex(task => !completed.value.has(task.id)) : unfinished
  }
  const activeTaskIndex = ref(firstPending())
  const activeTask = computed(() => tasks.value[activeTaskIndex.value])
  const firstAnswer = computed(() => {
    const task = activeTask.value
    return task?.options.find(option => option.id === day.value.answers[task.id])
  })
  const question = computed(() => {
    const task = activeTask.value
    return task?.skill === 'conflict' && firstAnswer.value?.correct ? task.followUp : task
  })
  let resumedAt = Date.now()

  function persist() {
    stored.value = {
      ...day.value,
      rounds: day.value.rounds.map(round => round.map(task => task.id)),
    }
    save()
  }

  function trackTime() {
    const now = Date.now()
    stats.value.elapsed += Math.max(0, now - resumedAt)
    resumedAt = now
  }

  function refreshDate(): boolean {
    const today = dateKey(new Date())
    if (day.value.date === today) return false
    // В другой вкладке уже могли начать новый день, пока эта была приостановлена.
    const latest = useLocalStore(progressKey).state.value
    day.value = startPractice(course, latest, today)
    activeTaskIndex.value = firstPending()
    resumedAt = Date.now()
    if (latest?.date !== today) persist()
    return true
  }

  function selectTask(index: number) {
    if (refreshDate() || !tasks.value[index] || completed.value.has(tasks.value[index].id)) return
    activeTaskIndex.value = index
  }

  function changeRound() {
    if (refreshDate() || nextRound.value === undefined) return
    if (!isFinished.value) trackTime()
    day.value.roundIndex = nextRound.value
    activeTaskIndex.value = firstPending()
    resumedAt = Date.now()
    persist()
  }

  function answer(option: PracticeOption): boolean {
    if (refreshDate() || !activeTask.value || completed.value.has(activeTask.value.id)) return false
    if (!question.value.options.some(item => item.id === option.id)) return false
    trackTime()
    day.value.answers[question.value.id] = option.id
    if (!option.correct) stats.value.mistakes += 1
    persist()
    return isFinished.value
  }

  // Длина календарного дня зависит от местного времени и перевода часов.
  let timer: number
  function scheduleMidnight() {
    window.clearTimeout(timer)
    refreshDate()
    const midnight = new Date()
    midnight.setHours(24, 0, 0, 0)
    timer = window.setTimeout(scheduleMidnight, midnight.getTime() - Date.now())
  }

  function syncProgress(event: StorageEvent) {
    if (event.key !== progressKey || !event.newValue) return
    const saved = parseJsonOrFallback<unknown>(event.newValue, null)
    if (!saved || typeof saved !== 'object' || !('date' in saved) || saved.date !== dateKey(new Date())) return
    const previousId = activeTask.value?.id
    day.value = startPractice(course, saved)
    const previousIndex = tasks.value.findIndex(task => task.id === previousId && !completed.value.has(task.id))
    activeTaskIndex.value = previousIndex < 0 ? firstPending() : previousIndex
    resumedAt = Date.now()
  }

  onMounted(() => {
    if (stored.value?.date !== day.value.date) persist()
    scheduleMidnight()
    window.addEventListener('focus', scheduleMidnight)
    document.addEventListener('visibilitychange', scheduleMidnight)
    window.addEventListener('storage', syncProgress)
  })
  onBeforeUnmount(() => {
    window.clearTimeout(timer)
    window.removeEventListener('focus', scheduleMidnight)
    document.removeEventListener('visibilitychange', scheduleMidnight)
    window.removeEventListener('storage', syncProgress)
  })

  return {day, tasks, stats, activeTaskIndex, activeTask, question, firstAnswer, completed, isFinished, nextCount, selectTask, changeRound, answer}
}
