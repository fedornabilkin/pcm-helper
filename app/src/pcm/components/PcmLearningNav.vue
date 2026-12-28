<script setup lang="ts">
import HintButton from '@/core/components/HintButton.vue'
import {useRoute} from "vue-router";

import {useDesign} from '@/pcm/useDesign'

const {selected} = useDesign()
const route = useRoute()

const sections = [
  {
    routeName: 'main',
    label: 'Наблюдать',
    description: 'Фильтры восприятия',
    icon: 'fa-filter',
  },
  {
    routeName: 'personality',
    label: 'Понять',
    description: 'Части и структура личности',
    icon: 'fa-person-rays',
  },
  {
    routeName: 'interaction',
    label: 'Выбрать формат',
    description: 'Стили взаимодействия',
    icon: 'fa-people-arrows',
  },
  {
    routeName: 'channel',
    label: 'Начать разговор',
    description: 'Каналы коммуникации',
    icon: 'fa-tower-cell',
  },
]

const isActive = (routeName: string): boolean => route.name === routeName
</script>

<template lang="pug">
section.pcm-learning-nav(aria-label="Навигатор по PCM")
  .pcm-learning-nav__heading
    .filter-example(v-if="selected.example" :key="selected.id")
      i.fa(:class="selected.icon" aria-hidden="true")
      h2.title.is-5 {{ selected.title }}
      HintButton(label="Пример начала разговора") «{{ selected.example }}»
    template(v-else)
      h2.title.is-5 Практика PCM
      HintButton(label="Как использовать навигатор PCM") Начните с наблюдения за словами и реакциями, затем выберите подходящий способ начать разговор.
  .pcm-learning-nav__steps
    .tabs.is-toggle.is-toggle-rounded.is-small
      ul
        li(v-for="section in sections" :key="section.routeName" :class="{'is-active': isActive(section.routeName)}")
          router-link(:to="{name: section.routeName}" :title="section.description" :aria-label="section.label")
            span.icon.is-small
              i.fa(:class="section.icon" aria-hidden="true")
            span.is-hidden-mobile {{ section.label }}
</template>

<style scoped>
.pcm-learning-nav {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  margin-bottom: var(--page-gap);
  padding: .75rem 1rem;
  border: 1px solid var(--app-border);
  border-radius: 8px;
  background: var(--app-surface-soft);
  box-shadow: var(--app-shadow);
}

.pcm-learning-nav__heading {
  display: flex;
  gap: .25rem;
  align-items: center;
}
.pcm-learning-nav__heading .title { margin: 0; }

.pcm-learning-nav__steps .tabs {
  margin-bottom: 0;
  overflow-x: auto;
}

.pcm-learning-nav__steps .tabs ul {
  flex-wrap: nowrap;
}

.pcm-learning-nav__steps .tabs a {
  min-height: 2.2rem;
  gap: 0.35rem;
  padding: 0.4rem 0.6rem;
}

.pcm-learning-nav__steps .tabs li.is-active a {
  border-color: var(--app-text);
  background: var(--app-surface);
  box-shadow: 0 0.2rem 0.6rem rgb(0 0 0 / 16%);
  color: var(--app-text);
  font-weight: 700;
}

.pcm-learning-nav__steps .tabs li.is-active a:hover {
  background: var(--app-surface-muted);
  color: var(--app-text);
}

@media (max-width: 1023px) {
  .pcm-learning-nav { grid-template-columns: minmax(0, 1fr); gap: .5rem; }
  .pcm-learning-nav__steps { width: 100%; }
  .pcm-learning-nav__steps li { flex: 1; }
}
@media (max-width: 768px) {
  .pcm-learning-nav { padding: .65rem .75rem; }
  .pcm-learning-nav__heading .title { font-size: 1rem; }
  .pcm-learning-nav__steps .tabs li a { padding: 0; min-height: 2.6rem; }
  .pcm-learning-nav__steps .tabs .icon { margin: 0; font-size: 1rem; }
}
</style>
