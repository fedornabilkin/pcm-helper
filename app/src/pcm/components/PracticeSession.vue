<script setup lang="ts">
import ServiceHeading from '@/components/template/ServiceHeading.vue'
import HintButton from '@/core/components/HintButton.vue'
import PracticeQuestionId from '@/pcm/components/PracticeQuestionId.vue'
import {computed, nextTick, onBeforeUnmount, onMounted, ref} from 'vue'
import {useLocalStore} from '@/core/composable/store/localStore'
import {parseJsonOrFallback} from '@/core/json/safeJson'
import {perceptions, skills, type PracticeOption} from '@/pcm/practice/task'
import type {Exercise, PracticeCourse} from '@/pcm/practice/course'
import {dateKey, shuffle} from '@/pcm/practice/day'
import {usePracticeDay} from '@/pcm/practice/usePracticeDay'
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

const {course, title} = defineProps<{course: PracticeCourse, title: string}>()
const {allTasks, roundCount} = course
const historyKey = course.key + '-history'
const {state: storedHistory, save: saveHistory} = useLocalStore(historyKey, {days: [] as PracticeHistoryDay[]})
function syncHistory(event: StorageEvent) {
  if (event.key === historyKey) storedHistory.value = parseJsonOrFallback(event.newValue, {days: []})
}
onMounted(() => window.addEventListener('storage', syncHistory))
onBeforeUnmount(() => window.removeEventListener('storage', syncHistory))
const {day, tasks, stats, activeTaskIndex, activeTask, question, firstAnswer, completed, isFinished, nextCount, selectTask, changeRound, answer} = usePracticeDay(course)
const practiceCard = ref<HTMLElement>()
const feedback = ref<HTMLElement>()
const heading = ref<HTMLElement>()
const shuffledOptions = computed(() => tasks.value.map(task => ({
  first: shuffle(task.options),
  second: task.skill === 'conflict' ? shuffle(task.followUp.options) : [],
})))
const followUp = computed(() => activeTask.value?.skill === 'conflict' && question.value.id !== activeTask.value.id)
const activeOptions = computed(() => shuffledOptions.value[activeTaskIndex.value]?.[followUp.value ? 'second' : 'first'])
const focus = computed(() => {
  const task = activeTask.value
  return task && task.skill !== 'conflict' ? PCM_HINT_FILTERS.find(item => item.value === task.filter) : undefined
})
const selectedAnswerId = computed(() => question.value && day.value.answers[question.value.id])
const activeAnswer = computed(() => question.value?.options.find(option => option.id === selectedAnswerId.value))
const navLabel = (task: Exercise, index: number) => task.skill === 'conflict' ? 'Ситуация ' + (index + 1) + '. ' + task.title : skills[task.skill].label
const currentStep = computed(() => {
  const task = activeTask.value
  if (task?.skill !== 'conflict') return task && skills[task.skill]
  return followUp.value ? {label: '2 / 2 · Оценка', icon: 'fa-scale-balanced'} : {label: '1 / 2 · Стратегия', icon: 'fa-magnifying-glass'}
})
const dayFinished = computed(() => completed.value.size === allTasks.length)
const nextTaskIndex = computed(() => {
  for (let step = 1; step < tasks.value.length; step++) {
    const index = (activeTaskIndex.value + step) % tasks.value.length
    if (!completed.value.has(tasks.value[index].id)) return index
  }
  return -1
})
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
const isToday = (date: string): boolean => date === day.value.date

const saveAttempt = (): void => {
  const completedAt = new Date()
  const today = dateKey(completedAt)
  const attempt: PracticeAttempt = {
    completedAt: completedAt.toISOString(),
    durationSeconds: Math.max(1, Math.round(stats.value.elapsed / 1000)),
    mistakes: stats.value.mistakes,
    total: tasks.value.length,
  }
  const existingDays = historyDays.value
  const previousDay = existingDays.find(day => day.date === today)
  const updatedDay: PracticeHistoryDay = {
    date: today,
    attempts: [attempt, ...(previousDay?.attempts ?? [])].slice(0, roundCount),
  }
  storedHistory.value = {
    days: [updatedDay, ...existingDays.filter(day => day.date !== today)].sort((first, second) => second.date.localeCompare(first.date)).slice(0, 10),
  }
  saveHistory()
}

const selectAnswer = async (option: PracticeOption): Promise<void> => {
  const previous = question.value.id
  if (answer(option)) saveAttempt()
  if (previous !== question.value?.id) return showCard()
  await nextTick()
  feedback.value?.scrollIntoView({block: 'nearest'})
}

const showCard = async (): Promise<void> => {
  await nextTick()
  if (activeTask.value?.skill === 'conflict') heading.value?.focus({preventScroll: true})
  const card = practiceCard.value
  if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({block: 'start'})
}

const setActiveTask = (index: number): void => {
  selectTask(index)
  showCard()
}

const nextSeries = (): void => {
  changeRound()
  showCard()
}

const optionClass = (option: PracticeOption): Record<string, boolean> => {
  const isSelected = selectedAnswerId.value === option.id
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
    slot(name="back")
    ServiceHeading(:title="title")
      slot
      br
      | Решённые задания вернутся завтра по местному времени. Прогресс сохраняется в этом браузере.
      template(#status)
        span.tag.is-light.ml-auto.practice-daily-count Сегодня {{ completed.size }} / {{ allTasks.length }}

    .practice-layout
      aside.practice-nav
        p.practice-nav__title Задания
        button.practice-nav__item(
          v-for="(task, index) in tasks"
          :key="task.id" :aria-label="navLabel(task, index)" :title="navLabel(task, index)" :aria-pressed="activeTaskIndex === index"
          type="button"
          :class="{'is-active': activeTaskIndex === index, 'is-complete': completed.has(task.id)}"
          :disabled="completed.has(task.id)"
          @click="setActiveTask(index)"
        )
          span.icon
            i.fa.fa-circle-check(v-if="completed.has(task.id)" aria-hidden="true")
            b(v-else-if="task.skill === 'conflict'") {{ index + 1 }}
            i.fa(v-else :class="skills[task.skill].icon" aria-hidden="true")
          span {{ task.skill === 'conflict' ? task.title : skills[task.skill].label }}
        button.button.is-small.is-light.practice-reset.icon-action(title="Перейти к другой серии" aria-label="Перейти к другой серии" v-if="!isFinished && nextCount" type="button" @click="nextSeries")
          span.icon
            i.fa.fa-shuffle
          span Другая серия

      section.practice-card(ref="practiceCard")
        template(v-if="activeTask")
          header.practice-card__header
            .practice-card__meta
              span.icon
                i.fa(:class="currentStep.icon")
              span {{ currentStep.label }}
            span.tag.is-light Серия {{ day.roundIndex + 1 }} из {{ roundCount }}
          .practice-card__content
            .is-flex.is-align-items-center.is-gap-1.mb-3
              h2.title.is-4.mb-0(ref="heading" tabindex="-1") {{ activeTask.title }}
              HintButton(label="Подсказка к заданию") {{ question.principle }}
            .practice-first-result.mb-3(v-if="followUp && firstAnswer" role="status")
              strong
                i.fa.fa-circle-check.mr-2(aria-hidden="true")
                | Верно · {{ firstAnswer.label }}
              p {{ firstAnswer.explanation }}
              details(:key="activeTask.id")
                summary Начало истории
                p {{ activeTask.prompt }}
            blockquote.practice-prompt {{ question.prompt }}
            p.practice-situation {{ question.situation }}
            PracticeQuestionId(:key="question.id" :id="question.id")
            .practice-options
              button.practice-option(
                v-for="option in activeOptions"
                :key="question.id + option.id"
                :aria-pressed="selectedAnswerId === option.id"
                :aria-disabled="completed.has(activeTask.id)"
                type="button"
                :class="[optionClass(option), {'is-filter-option': filterOptionMeta(option)}]"
                :style="filterOptionMeta(option) ? {'--type-color': filterOptionMeta(option)?.color} : undefined"
                @click="selectAnswer(option)"
              )
                span.practice-option__type-icon(aria-hidden="true" v-if="filterOptionMeta(option)")
                  i.fa(:class="filterOptionMeta(option)?.icon")
                span.icon(v-if="option.icon && selectedAnswerId !== option.id")
                  i.fa(:class="option.icon" aria-hidden="true")
                span.icon.practice-option__result(aria-hidden="true" v-if="selectedAnswerId === option.id")
                  i.fa(:class="option.correct ? 'fa-check' : 'fa-rotate-left'")
                span {{ option.label }}
            .practice-feedback(ref="feedback" role="status" v-if="activeAnswer" :class="activeAnswer.correct ? 'is-correct' : 'is-wrong'")
              span.icon
                i.fa(:class="activeAnswer.correct ? 'fa-circle-check' : 'fa-lightbulb'")
              div
                strong {{ activeAnswer.correct ? 'Подходит' : 'Попробуйте ещё' }}
                p {{ activeAnswer.explanation }}
                router-link.practice-reference(v-if="followUp && activeAnswer.correct && firstAnswer" :to="{name: 'conflictStrategy', params: {slug: firstAnswer.id}}")
                  i.fa.fa-book-open.mr-2(aria-hidden="true")
                  | Разбор стратегии «{{ firstAnswer.label }}»
                p.practice-focus(v-if="activeAnswer.correct && activeTask.skill !== 'filter' && focus")
                  i.fa.mr-1(:class="focus.icon" :style="{color: focus.color}" aria-hidden="true")
                  | Фильтр упражнения — {{ focus.label }} · {{ perceptions[focus.value] }}
        .practice-card__content(v-else)
          h2.title.is-5.mb-0 {{ dayFinished ? 'Практика на сегодня завершена' : 'Серия пройдена' }}
        footer.practice-card__footer
          p(v-if="dayFinished" role="status") Все {{ allTasks.length }} заданий на сегодня выполнены. Они снова будут доступны завтра.
          template(v-else-if="isFinished")
            p(v-if="activeTask") Серия пройдена.
            button.button.is-success(type="button" @click="nextSeries")
              span.icon
                i.fa.fa-arrow-right(aria-hidden="true")
              span {{ nextCount === tasks.length ? (nextCount === 5 ? 'Ещё 5 ситуаций' : 'Ещё 4 ситуации') : 'Продолжить серию' }}
          template(v-else)
            HintButton(label="Как пройти задание") После ошибки можно попробовать снова. Если сменить серию, к пропущенным заданиям можно вернуться сегодня.
            button.button.is-info.icon-action(v-if="nextTaskIndex >= 0" type="button" @click="setActiveTask(nextTaskIndex)" aria-label="Следующее задание" title="Следующее задание")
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
              span {{ day.attempts.length }} {{ plurals.select(day.attempts.length) === 'one' ? 'серия' : plurals.select(day.attempts.length) === 'few' ? 'серии' : 'серий' }}
            .practice-history-attempts
              div.practice-history-attempt(v-for="attempt in day.attempts" :key="attempt.completedAt")
                span.practice-history-attempt__time {{ formatTime(attempt.completedAt) }}
                span {{ formatDuration(attempt.durationSeconds) }}
                span(:class="{'is-clean': !attempt.mistakes}") {{ formatMistakes(attempt.mistakes) }}
</template>

<style scoped>
.practice-first-result { padding: .75rem; background: var(--app-surface-muted); border-radius: .5rem; font-size: .9rem; }
.practice-first-result strong, .practice-reference { color: var(--app-text); }
.practice-first-result .fa { color: #1f9d61; }
.practice-first-result summary { cursor: pointer; color: var(--app-text-muted); margin-top: .35rem; }
.practice-reference { display: inline-block; margin-top: .55rem; font-size: .85rem; text-decoration: underline; }
.practice-card__content h2[tabindex="-1"]:focus { outline: none; }
.practice-daily-count { padding-inline: .35rem; font-variant-numeric: tabular-nums; }
.practice-layout { display: grid; grid-template-columns: 170px minmax(0, 1fr) 245px; gap: 1rem; align-items: start; }
.practice-nav, .practice-card, .practice-stats { border: 1px solid var(--app-border); border-radius: 0.7rem; background: var(--app-surface); box-shadow: var(--app-shadow); }
.practice-nav { display: grid; gap: 0.35rem; padding: 0.65rem; }
.practice-nav__title { margin: 0.2rem 0 0.3rem; padding: 0 0.3rem; color: var(--app-text-muted); font-size: 0.76rem; font-weight: 700; text-transform: uppercase; }
.practice-nav__item { display: flex; align-items: center; gap: 0.4rem; min-height: 2.35rem; padding: 0.4rem 0.5rem; border: 1px solid transparent; border-radius: 0.45rem; background: transparent; color: var(--app-text); cursor: pointer; font-size: 0.82rem; text-align: left; }
.practice-nav__item .icon { flex: none; }
.practice-nav__item span:not(.icon) { overflow-wrap: anywhere; }
.practice-nav__item:disabled { cursor: default; }
.practice-nav__item:enabled:hover { background: var(--app-surface-muted); }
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
