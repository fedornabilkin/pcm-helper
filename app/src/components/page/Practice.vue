<script setup lang="ts">
import ServiceHeading from '@/components/template/ServiceHeading.vue'
import HintButton from '@/core/components/HintButton.vue'
import PracticeQuestionId from '@/pcm/components/PracticeQuestionId.vue'
import {computed, nextTick, ref, shallowRef} from 'vue'
import {useLocalStore} from '@/core/composable/store/localStore'
import {perceptions, skills, type PracticeOption} from '@/pcm/practice/task'
import {createRounds, roundCount, shuffle, startPractice, type PracticeProgress} from '@/pcm/practice/rounds'
import {PCM_HINT_FILTERS} from '@/networker/entity/graph/pcmHint'

interface PracticeAttempt {
  completedAt: string;
  durationSeconds: number;
  mistakes: number;
  total: number;
}

interface PracticeHistoryDay {
  date: string;
  attempts: PracticeAttempt[];
}

const {state: storedProgress, save: saveProgress} = useLocalStore('pcm-practice-progress')
const {state: storedHistory, save: saveHistory} = useLocalStore('pcm-practice-history', {days: [] as PracticeHistoryDay[]})
const initial = startPractice(storedProgress.value)
const rounds = shallowRef(initial.rounds)
const tasks = computed(() => rounds.value[0])
const roundNumber = computed(() => roundCount - rounds.value.length + 1)
const selectedAnswers = ref(initial.answers)
const mistakes = ref(initial.mistakes)
const startedAt = ref(Date.now() - initial.elapsed)
const practiceCard = ref<HTMLElement>()
const feedback = ref<HTMLElement>()
const completed = computed(() => tasks.value.filter(task =>
  task.options.some(option => option.id === selectedAnswers.value[task.id] && option.correct),
).map(task => task.id))
const activeTaskIndex = ref(Math.max(0, tasks.value.findIndex(task => !completed.value.includes(task.id))))
const shuffledOptions = computed(() => tasks.value.map(task => shuffle(task.options)))
const activeOptions = computed(() => shuffledOptions.value[activeTaskIndex.value])
const activeTask = computed(() => tasks.value[activeTaskIndex.value])
const focus = computed(() => PCM_HINT_FILTERS.find(item => item.value === activeTask.value.filter))
const activeAnswer = computed(() => activeTask.value.options.find(option => option.id === selectedAnswers.value[activeTask.value.id]))
const progress = computed(() => `${completed.value.length} / ${tasks.value.length}`)
const isFinished = computed(() => completed.value.length === tasks.value.length)
const historyDays = computed<PracticeHistoryDay[]>(() => {
  if (!Array.isArray(storedHistory.value?.days)) {
    return []
  }
  return storedHistory.value.days
    .filter((day: PracticeHistoryDay) => typeof day?.date === 'string' && Array.isArray(day.attempts))
    .map((day: PracticeHistoryDay) => ({
      date: day.date,
      attempts: day.attempts.filter(attempt => typeof attempt?.completedAt === 'string'),
    }))
})
const allAttempts = computed(() => historyDays.value.flatMap(day => day.attempts))
const bestAttempt = computed(() => [...allAttempts.value].sort((first, second) => first.mistakes - second.mistakes || first.durationSeconds - second.durationSeconds)[0])

const dateKey = (date: Date): string => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
const formatDuration = (durationSeconds: number): string => {
  const minutes = Math.floor(durationSeconds / 60)
  const seconds = durationSeconds % 60
  return minutes ? `${minutes} мин ${String(seconds).padStart(2, '0')} с` : `${seconds} с`
}
const plurals = new Intl.PluralRules('ru')
const formatMistakes = (count: number): string => {
  if (!count) return 'без ошибок'
  const form = plurals.select(count)
  return count + ' ' + (form === 'one' ? 'ошибка' : form === 'few' ? 'ошибки' : 'ошибок')
}
const formatDate = (date: string): string => new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'long', year: 'numeric'}).format(new Date(`${date}T12:00:00`))
const formatTime = (date: string): string => new Intl.DateTimeFormat('ru-RU', {hour: '2-digit', minute: '2-digit'}).format(new Date(date))
const isToday = (date: string): boolean => date === dateKey(new Date())

const saveAttempt = (): void => {
  const completedAt = new Date()
  const today = dateKey(completedAt)
  const attempt: PracticeAttempt = {
    completedAt: completedAt.toISOString(),
    durationSeconds: Math.max(1, Math.round((Date.now() - startedAt.value) / 1000)),
    mistakes: mistakes.value,
    total: tasks.value.length,
  }
  const existingDays = historyDays.value
  const previousDay = existingDays.find(day => day.date === today)
  const updatedDay: PracticeHistoryDay = {
    date: today,
    attempts: [attempt, ...(previousDay?.attempts ?? [])].slice(0, 5),
  }
  storedHistory.value = {
    days: [updatedDay, ...existingDays.filter(day => day.date !== today)].sort((first, second) => second.date.localeCompare(first.date)).slice(0, 10),
  }
  saveHistory()
}

const persistRound = (): void => {
  storedProgress.value = {
    rounds: rounds.value.map(round => round.map(task => task.id)),
    answers: selectedAnswers.value,
    mistakes: mistakes.value,
    elapsed: Math.max(0, Date.now() - startedAt.value),
  } satisfies PracticeProgress
  saveProgress()
}

persistRound()

const selectAnswer = async (option: PracticeOption): Promise<void> => {
  if (completed.value.includes(activeTask.value.id)) return
  selectedAnswers.value[activeTask.value.id] = option.id
  if (!option.correct) mistakes.value += 1
  if (isFinished.value) saveAttempt()
  persistRound()
  await nextTick()
  feedback.value?.scrollIntoView({block: 'nearest'})
}

const setActiveTask = async (index: number): Promise<void> => {
  activeTaskIndex.value = index
  await nextTick()
  const card = practiceCard.value
  if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({block: 'start'})
}

const nextTask = (): void => {
  const count = tasks.value.length
  for (let step = 1; step < count; step++) {
    const index = (activeTaskIndex.value + step) % count
    if (!completed.value.includes(tasks.value[index].id)) {
      setActiveTask(index)
      return
    }
  }
  setActiveTask((activeTaskIndex.value + 1) % count)
}

const resetPractice = (): void => {
  rounds.value = rounds.value.length > 1 ? rounds.value.slice(1) : createRounds()
  selectedAnswers.value = {}
  mistakes.value = 0
  startedAt.value = Date.now()
  setActiveTask(0)
  persistRound()
}

const optionClass = (option: PracticeOption): Record<string, boolean> => {
  const isSelected = selectedAnswers.value[activeTask.value.id] === option.id
  return {
    'is-selected': isSelected,
    'is-correct': isSelected && option.correct,
    'is-wrong': isSelected && !option.correct,
  }
}

const filterOptionMeta = (option: PracticeOption) => {
  if (activeTask.value.skill !== 'filter') {
    return undefined
  }
  return PCM_HINT_FILTERS.find(item => item.value === option.id)
}
</script>

<template lang="pug">
  .container.practice-page
    ServiceHeading(title="Практикум PCM")
      | В каждой серии четыре ситуации. Выбирайте ответ, который точнее всего подходит к вопросу.
      br
      | По одной реплике можно заметить фильтр восприятия. Для вывода о личности этого мало. Прогресс сохраняется в этом браузере.
      template(#status)
        span.tag.is-light.ml-auto(:aria-label="'Прогресс: ' + progress") {{ progress }}

    .practice-layout
      aside.practice-nav
        p.practice-nav__title Задания
        button.practice-nav__item(
          v-for="(task, index) in tasks"
          :key="task.id" :aria-label="skills[task.skill].label" :title="skills[task.skill].label" :aria-pressed="activeTaskIndex === index"
          type="button"
          :class="{'is-active': activeTaskIndex === index, 'is-complete': completed.includes(task.id)}"
          @click="setActiveTask(index)"
        )
          span.icon
            i.fa(:class="completed.includes(task.id) ? 'fa-circle-check' : skills[task.skill].icon")
          span {{ skills[task.skill].label }}
        button.button.is-small.is-light.practice-reset.icon-action(title="Перейти к другой серии" aria-label="Перейти к другой серии" v-if="!isFinished" type="button" @click="resetPractice")
          span.icon
            i.fa.fa-shuffle
          span Другая серия

      section.practice-card(ref="practiceCard")
        header.practice-card__header
          .practice-card__meta
            span.icon
              i.fa(:class="skills[activeTask.skill].icon")
            span {{ skills[activeTask.skill].label }}
          span.tag.is-light Серия {{ roundNumber }} из {{ roundCount }}
        .practice-card__content
          .is-flex.is-align-items-center.is-gap-1.mb-3
            h2.title.is-4.mb-0 {{ activeTask.title }}
            HintButton(label="Подсказка к заданию") {{ activeTask.principle }}
          blockquote.practice-prompt {{ activeTask.prompt }}
          p.practice-situation {{ activeTask.situation }}
          PracticeQuestionId(:key="activeTask.id" :id="activeTask.id")
          .practice-options
            button.practice-option(
              v-for="option in activeOptions"
              :key="activeTask.id + option.id"
              :aria-pressed="selectedAnswers[activeTask.id] === option.id"
              :aria-disabled="completed.includes(activeTask.id)"
              type="button"
              :class="[optionClass(option), {'is-filter-option': filterOptionMeta(option)}]"
              :style="filterOptionMeta(option) ? {'--type-color': filterOptionMeta(option)?.color} : undefined"
              @click="selectAnswer(option)"
            )
              span.practice-option__type-icon(aria-hidden="true" v-if="filterOptionMeta(option)")
                i.fa(:class="filterOptionMeta(option)?.icon")
              span.icon.practice-option__result(aria-hidden="true" v-if="selectedAnswers[activeTask.id] === option.id")
                i.fa(:class="option.correct ? 'fa-check' : 'fa-rotate-left'")
              span {{ option.label }}
          .practice-feedback(ref="feedback" role="status" v-if="activeAnswer" :class="activeAnswer.correct ? 'is-correct' : 'is-wrong'")
            span.icon
              i.fa(:class="activeAnswer.correct ? 'fa-circle-check' : 'fa-lightbulb'")
            div
              strong {{ activeAnswer.correct ? 'Подходит' : 'Попробуйте ещё' }}
              p {{ activeAnswer.explanation }}
              p.practice-focus(v-if="activeAnswer.correct && activeTask.skill !== 'filter' && focus")
                i.fa.mr-1(:class="focus.icon" :style="{color: focus.color}" aria-hidden="true")
                | Фильтр упражнения — {{ focus.label }} · {{ perceptions[focus.value] }}
        footer.practice-card__footer
          p(v-if="isFinished") Серия пройдена.
          HintButton(v-else label="Как пройти задание") Выберите ответ и прочитайте разбор. Можно попробовать ещё раз. «Другая серия» пропускает оставшиеся задания без записи в статистику.
          button.button.is-success(type="button" v-if="isFinished" @click="resetPractice")
            span.icon
              i.fa.fa-rotate-left(aria-hidden="true")
            span Ещё 4 ситуации
          button.button.is-info.icon-action(type="button" v-else @click="nextTask" aria-label="Следующее задание" title="Следующее задание")
            span Следующее
            span.icon
              i.fa.fa-arrow-right

      section.practice-stats
        header.practice-stats__header
          div
            p.heading Практикум
            h2.title.is-5 Статистика
          .practice-stats__best(v-if="bestAttempt")
            span.icon
              i.fa.fa-trophy
            div
              strong Лучший результат
              span {{ formatMistakes(bestAttempt.mistakes) }} · {{ formatDuration(bestAttempt.durationSeconds) }}
        p.practice-stats__empty(v-if="!historyDays.length") Первое завершённое прохождение появится здесь.
        .practice-history(v-else)
          article.practice-history-day(v-for="day in historyDays" :key="day.date")
            header.practice-history-day__header
              strong {{ isToday(day.date) ? 'Сегодня' : formatDate(day.date) }}
              span {{ day.attempts.length }} {{ plurals.select(day.attempts.length) === 'few' ? 'раза' : 'раз' }}
            .practice-history-attempts
              div.practice-history-attempt(v-for="attempt in day.attempts" :key="attempt.completedAt")
                span.practice-history-attempt__time {{ formatTime(attempt.completedAt) }}
                span {{ formatDuration(attempt.durationSeconds) }}
                span(:class="{'is-clean': !attempt.mistakes}") {{ formatMistakes(attempt.mistakes) }}
</template>

<style scoped>
.practice-layout { display: grid; grid-template-columns: 170px minmax(0, 1fr) 245px; gap: 1rem; align-items: start; }
.practice-nav, .practice-card, .practice-stats { border: 1px solid var(--app-border); border-radius: 0.7rem; background: var(--app-surface); box-shadow: var(--app-shadow); }
.practice-nav { display: grid; gap: 0.35rem; padding: 0.65rem; }
.practice-nav__title { margin: 0.2rem 0 0.3rem; padding: 0 0.3rem; color: var(--app-text-muted); font-size: 0.76rem; font-weight: 700; text-transform: uppercase; }
.practice-nav__item { display: flex; align-items: center; gap: 0.4rem; min-height: 2.35rem; padding: 0.4rem 0.5rem; border: 1px solid transparent; border-radius: 0.45rem; background: transparent; color: var(--app-text); cursor: pointer; font-size: 0.82rem; text-align: left; }
.practice-nav__item:hover { background: var(--app-surface-muted); }
.practice-nav__item.is-active { border-color: var(--app-accent); background: color-mix(in srgb, var(--app-accent) 12%, var(--app-surface)); font-weight: 700; }
.practice-nav__item.is-complete .icon { color: #1f9d61; }
.practice-reset { margin-top: 0.35rem; }
.practice-card { overflow: hidden; }
.practice-card__header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.9rem 1rem; background: var(--app-surface-muted); }
.practice-card__meta { display: flex; align-items: center; gap: 0.4rem; color: var(--app-text-muted); font-size: 0.82rem; font-weight: 700; }
.practice-card__meta .icon { color: var(--app-accent); }
.practice-card__content { padding: 1.15rem; }
.practice-card__content .title { margin-bottom: 0.8rem; }
.practice-prompt { margin: 0; padding: 0.85rem 0.95rem; border-left: 3px solid var(--app-accent); border-radius: 0 0.5rem 0.5rem 0; background: color-mix(in srgb, var(--app-accent) 10%, var(--app-surface)); color: var(--app-text); font-size: 1.03rem; font-weight: 600; line-height: 1.45; }
.practice-situation { margin: .75rem 0 .25rem; color: var(--app-text-muted); }
.practice-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
.practice-option { min-width: 0; overflow-wrap: anywhere; display: flex; align-items: flex-start; gap: 0.5rem; min-height: 100%; width: 100%; padding: 0.7rem; border: 1px solid var(--app-border); border-radius: 0.5rem; background: var(--app-surface-muted); color: var(--app-text); cursor: pointer; font-size: 0.84rem; text-align: left; line-height: 1.4; }
.practice-option:hover { border-color: var(--app-accent); }
.practice-option.is-selected { box-shadow: inset 0 0 0 1px var(--app-accent); }
.practice-option.is-correct { border-color: #23a66a; background: color-mix(in srgb, #23a66a 11%, var(--app-surface)); }
.practice-option.is-wrong { border-color: #e87932; background: color-mix(in srgb, #e87932 11%, var(--app-surface)); }
.practice-option.is-correct .icon { color: #1f9d61; }
.practice-option.is-wrong .icon { color: #d66a21; }
.practice-option.is-filter-option { border-color: color-mix(in srgb, var(--type-color) 50%, var(--app-border)); background: color-mix(in srgb, var(--type-color) 8%, var(--app-surface-muted)); }
.practice-option.is-filter-option:hover { border-color: var(--type-color); background: color-mix(in srgb, var(--type-color) 14%, var(--app-surface)); }
.practice-option.is-filter-option.is-selected { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--type-color) 70%, transparent); }
.practice-option__type-icon { display: inline-flex; flex: 0 0 auto; align-items: center; justify-content: center; width: 1.45rem; color: var(--type-color); font-size: 1.25rem; }
.practice-option__result { flex: none; width: 1rem; height: 1.2rem; }
.practice-option[aria-disabled=true] { cursor: default; }
.practice-feedback { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.5rem; margin-top: 0.75rem; padding: 0.75rem; border-radius: 0.5rem; }
.practice-feedback.is-correct { background: color-mix(in srgb, #23a66a 12%, var(--app-surface)); color: color-mix(in srgb, #23a66a 46%, var(--app-text)); }
.practice-feedback.is-wrong { background: color-mix(in srgb, #e87932 12%, var(--app-surface)); color: color-mix(in srgb, #e87932 46%, var(--app-text)); }
.practice-feedback strong { font-size: 0.86rem; }
.practice-feedback p { margin: 0.15rem 0 0; color: var(--app-text-muted); font-size: 0.84rem; line-height: 1.4; }
.practice-feedback .practice-focus { margin-top: .5rem; font-weight: 600; }
.practice-card__footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.85rem 1rem; border-top: 1px solid var(--app-border); background: var(--app-surface-muted); }
.practice-card__footer p { margin: 0; color: var(--app-text-muted); font-size: 0.78rem; }
.practice-stats { padding: 0.8rem; }
.practice-stats__header { display: grid; gap: 0.65rem; margin-bottom: 0.7rem; }
.practice-stats__header .heading { margin-bottom: 0.15rem; color: var(--app-text-muted); }
.practice-stats__header .title { margin: 0; }
.practice-stats__best { display: flex; align-items: center; gap: 0.55rem; padding: 0.55rem 0.65rem; border-radius: 0.5rem; background: color-mix(in srgb, #e7b226 13%, var(--app-surface-muted)); color: var(--app-text); font-size: 0.78rem; }
.practice-stats__best .icon { color: #b77900; font-size: 1.05rem; }
.practice-stats__best strong, .practice-stats__best span { display: block; }
.practice-stats__best span { margin-top: 0.08rem; color: var(--app-text-muted); }
.practice-stats__empty { margin: 0; padding: 0.85rem; border-radius: 0.5rem; background: var(--app-surface-muted); color: var(--app-text-muted); font-size: 0.85rem; }
.practice-history { display: grid; gap: 0.5rem; }
.practice-history-day { padding: 0.55rem; border: 1px solid var(--app-border); border-radius: 0.55rem; background: var(--app-surface-muted); }
.practice-history-day__header { display: flex; align-items: baseline; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.5rem; }
.practice-history-day__header strong { font-size: 0.86rem; }
.practice-history-day__header span { color: var(--app-text-muted); font-size: 0.75rem; }
.practice-history-attempts { display: grid; gap: 0.32rem; }
.practice-history-attempt { display: grid; grid-template-columns: 3rem 1fr auto; gap: 0.45rem; align-items: center; color: var(--app-text-muted); font-size: 0.77rem; }
.practice-history-attempt__time { color: var(--app-text); font-weight: 700; }
.practice-history-attempt .is-clean { color: #1f9d61; font-weight: 700; }

@media screen and (max-width: 1120px) {
  .practice-layout { grid-template-columns: 170px minmax(0, 1fr); }
  .practice-stats { grid-column: 2; }
  .practice-stats__header { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
  .practice-history { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media screen and (max-width: 768px) {
  .practice-layout { grid-template-columns: minmax(0, 1fr); gap: var(--page-gap); }
  .practice-stats { grid-column: auto; }
  .practice-nav { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
  .practice-nav .practice-reset { min-width: 0; }
  .practice-nav__title { display: none; }
  .practice-reset { margin: 0; }
  .practice-nav__item { justify-content: center; padding: 0.35rem; }
  .practice-nav__item span:not(.icon) { display: none; }
  .practice-history { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media screen and (max-width: 460px) {
  .practice-card__footer { gap: .5rem; padding: .65rem .85rem; }
  .practice-card__content { padding: .85rem; }
  .practice-options { grid-template-columns: minmax(0, 1fr); }
  .practice-stats__header { display: grid; grid-template-columns: 1fr; align-items: flex-start; }
  .practice-history { grid-template-columns: 1fr; }
}
</style>
