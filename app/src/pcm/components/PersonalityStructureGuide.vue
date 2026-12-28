<script setup lang="ts">
import HintButton from '@/core/components/HintButton.vue'
import {computed, ref} from "vue";

const props = defineProps<{filters: any[]}>()

const selectedTypes = ref<string[]>([])

const findType = (name: string) => props.filters.find((item) => item.name === name)
const selectedItems = computed(() => selectedTypes.value.map(findType).filter(Boolean))

const needs = (item: any): string[] => item?.needs?.map((need: {title: string}) => need.title) ?? []
const typeColor = (item: any): string => ({
  info: '#479df8',
  link: '#9d3cf1',
  primary: '#ef8f37',
  success: '#9d6436',
  warning: '#edda52',
  danger: '#e69492',
}[item?.color?.bulmaName] ?? '#7a8795')

const typeIcon = (name: string): string => ({
  logic: 'fa-face-meh',
  persistent: 'fa-face-grimace',
  soulful: 'fa-face-kiss-wink-heart',
  dreamer: 'fa-face-grin-stars',
  rebel: 'fa-face-grin-tongue-wink',
  activist: 'fa-face-grin-wide',
}[name] ?? 'fa-user')

const toggleType = (name: string): void => {
  const index = selectedTypes.value.indexOf(name)
  if (index !== -1) {
    selectedTypes.value.splice(index, 1)
    return
  }

  if (selectedTypes.value.length === 2) selectedTypes.value.shift()
  selectedTypes.value.push(name)
}

const isSelected = (name: string): boolean => selectedTypes.value.includes(name)
</script>

<template lang="pug">
section.personality-structure
  .personality-structure__intro
    h2.title.is-5.mb-0 Структура личности: «лифт» PCM
    HintButton(label="Как сравнить типы личности")
      | Выберите до двух этажей для сравнения. Повторное нажатие снимает выбор.
      br
      | В каждом человеке есть все шесть типов в разной последовательности. Это учебная схема, а не профиль.
      br
      strong База
      |  — привычный способ воспринимать и начинать контакт.
      br
      strong Фаза
      |  — текущие мотиваторы и потребности. Она может меняться в течение жизни и влиять на реакции на стресс.

  .personality-elevator(aria-label="Шесть этажей структуры личности")
    button.personality-elevator__floor(
      v-for="item in filters"
      :key="item.name"
      type="button"
      :class="{'is-selected': isSelected(item.name)}"
      :style="{'--type-color': typeColor(item)}"
      :aria-pressed="isSelected(item.name)"
      @click="toggleType(item.name)"
    )
      strong {{ item.personalityType }}
      span.personality-elevator__icon.icon
        i.fa(:class="typeIcon(item.name)" aria-hidden="true")
      span {{ item.getPerception?.() || item.perception?.short }}

  .personality-comparison(v-if="selectedItems.length")
    h3.title.is-6 Сравнить два типа
    .personality-comparison__grid
      article.card.personality-comparison__card(v-for="item in selectedItems" :key="item.name")
        header.card-header(:style="{backgroundColor: typeColor(item)}")
          p.card-header-title.has-text-white
            span {{ item.personalityType }}
            span.icon.personality-comparison__header-icon
              i.fa(:class="typeIcon(item.name)" aria-hidden="true")
        .card-content
          p
            strong Фильтр:&nbsp;
            | {{ item.getPerception?.() || item.perception?.short }}
          p
            strong Сильная сторона:&nbsp;
            | {{ item.getCharacter?.() || item.character?.strong }}
          .tags
            span.tag(v-for="need in needs(item)" :key="need") {{ need }}
</template>

<style scoped>
.personality-structure {
  margin-bottom: var(--page-gap);
  padding: 1rem;
  border: 1px solid var(--app-border);
  border-radius: 8px;
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.personality-structure__intro {
  display: flex;
  align-items: center;
  gap: .35rem;
  margin-bottom: .75rem;
}

.personality-elevator {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: 6px;
}

.personality-elevator__floor {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 1.5rem;
  gap: 0.25rem 0.4rem;
  min-height: 5.25rem;
  padding: 0.55rem;
  border: 0;
  border-right: 1px solid var(--app-border);
  background: var(--app-surface);
  color: var(--app-text);
  cursor: pointer;
  font-size: 0.78rem;
  text-align: left;
}

.personality-elevator__floor:last-child { border-right: 0; }
.personality-elevator__floor > span:last-child { grid-column: 1 / -1; }
.personality-elevator__icon { align-self: start; justify-self: end; color: var(--type-color); font-size: 1.4rem; }
.personality-elevator__floor > span:last-child { color: var(--app-text-muted); }
.personality-elevator__floor:hover { background: var(--app-surface-muted); }
.personality-elevator__floor.is-selected { box-shadow: inset 0 0 0 3px var(--type-color), 0 0.25rem 0.75rem color-mix(in srgb, var(--type-color) 30%, transparent); font-weight: 700; }

.personality-comparison { margin-top: 1rem; }
.personality-comparison .title { margin-bottom: 0.75rem; }
.personality-comparison__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: var(--page-gap); }
.personality-comparison__card .card-header-title { align-items: center; }
.personality-comparison__header-icon { width: 1.6rem; height: 1.6rem; margin-left: auto; font-size: 1.4rem; }
.personality-comparison__card p { margin: 0.4rem 0; font-size: 0.9rem; }
.personality-comparison__card .tags { margin-top: 0.65rem; }

.personality-comparison__card .tag { height: auto; white-space: normal; padding-block: .25rem; }

@media (min-width: 769px) and (max-width: 959px) {
  .personality-elevator { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .personality-elevator__floor:nth-child(3n) { border-right: 0; }
  .personality-elevator__floor:nth-child(n + 4) { border-top: 1px solid var(--app-border); }
}
@media screen and (max-width: 768px) {
  .personality-structure { padding: .75rem; }
  .personality-elevator { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .personality-elevator__floor:nth-child(2n) { border-right: 0; }
  .personality-elevator__floor:nth-child(n + 3) { border-top: 1px solid var(--app-border); }
}
</style>
