<script setup lang="ts">
import {useRoute} from 'vue-router'

const route = useRoute()

const services = [
  {
    routeName: 'conversation',
    title: 'Навигатор разговора',
    description: 'Подготовить следующий шаг',
    icon: 'fa-comments',
  },
  {
    routeName: 'stress',
    title: 'Стресс-радар',
    description: 'Выбрать бережную реакцию',
    icon: 'fa-life-ring',
  },
  {
    routeName: 'needs',
    title: 'Потребности и ресурс',
    description: 'Провести личный чек-ин',
    icon: 'fa-seedling',
  },
  {
    routeName: 'practice',
    title: 'Практикум PCM',
    description: 'Потренировать навыки',
    icon: 'fa-graduation-cap',
  },
  {
    routeName: 'dictionary',
    title: 'Словарь фраз',
    description: 'Подобрать и сохранить формулировку',
    icon: 'fa-book-open',
  },
]
</script>

<template lang="pug">
  section.service-shortcuts(aria-label="Сервисы PCM Helper")
    .container.service-shortcuts__inner
      .service-shortcuts__links
        router-link.service-shortcut(
          v-for="service in services"
          :key="service.routeName"
          :aria-label="service.title" :title="service.title + ' — ' + service.description"
          :to="{name: service.routeName}"
          :class="{'is-active': route.name === service.routeName}"
        )
          span.icon.service-shortcut__icon
            i.fa(:class="service.icon" aria-hidden="true")
          strong.is-hidden-mobile {{ service.title }}
</template>

<style scoped>
.service-shortcuts {
  margin-bottom: var(--page-gap);
}

.service-shortcuts__inner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.service-shortcuts__links {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  width: 100%;
  gap: 0.5rem;
}

.service-shortcut {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.55rem;
  padding: 0.35rem 0.65rem;
  border: 1px solid var(--app-border);
  border-radius: 0.55rem;
  background: var(--app-surface-soft);
  box-shadow: var(--app-shadow);
  color: var(--app-text);
  text-decoration: none;
}

.service-shortcut:hover {
  background: var(--app-surface-muted);
  color: var(--app-text);
}

.service-shortcut.is-active {
  border-color: var(--app-accent);
  background: color-mix(in srgb, var(--app-accent) 13%, var(--app-surface));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--app-accent) 36%, transparent), var(--app-shadow);
}

.service-shortcut__icon {
  color: var(--app-accent);
  font-size: 1.1rem;
}

.service-shortcut strong { font-size: .85rem; line-height: 1.25; color: inherit; }
@media (max-width: 1215px) {
  .service-shortcut { justify-content: center; flex-direction: column; text-align: center; padding: .5rem .2rem; }
}
@media (max-width: 768px) {
  .service-shortcuts__links { gap: .35rem; }
  .service-shortcut { min-height: 2.75rem; padding: .35rem; }
}
</style>
