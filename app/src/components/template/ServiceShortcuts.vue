<script setup lang="ts">
import {useRoute} from 'vue-router'

const route = useRoute()

const services = [
  {
    routeName: 'conversation',
    short: 'Разговор',
    title: 'Навигатор разговора',
    description: 'Подготовить следующий шаг',
    icon: 'fa-comments',
  },
  {
    routeName: 'stress',
    short: 'Стресс',
    title: 'Стресс-радар',
    description: 'Выбрать бережную реакцию',
    icon: 'fa-life-ring',
  },
  {
    routeName: 'needs',
    short: 'Ресурс',
    title: 'Потребности и ресурс',
    description: 'Провести личный чек-ин',
    icon: 'fa-seedling',
  },
  {
    routeName: 'practice',
    short: 'Практика',
    title: 'Практикум PCM',
    description: 'Потренировать навыки',
    icon: 'fa-graduation-cap',
  },
  {
    routeName: 'dictionary',
    short: 'Словарь',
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
          :aria-label="service.title" :title="service.description"
          :to="{name: service.routeName}"
          :class="{'is-active': route.name === service.routeName}"
        )
          span.icon.service-shortcut__icon
            i.fa(:class="service.icon" aria-hidden="true")
          span.service-shortcut__copy
            strong.full {{ service.title }}
            strong.short {{ service.short }}
            small {{ service.description }}
</template>

<style scoped>
.service-shortcuts { margin-bottom: var(--module-gap); }
.service-shortcuts__links {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: .75rem;
}
.service-shortcut {
  display: flex;
  align-items: center;
  gap: .65rem;
  padding: .85rem;
  border: 1px solid var(--app-border);
  border-radius: var(--module-radius);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
  color: var(--app-text);
}
.service-shortcut:hover, .service-shortcut.is-active { border-color: var(--app-accent); }
.service-shortcut__icon {
  flex: none;
  width: 2.45rem;
  height: 2.45rem;
  border-radius: 50%;
  color: var(--app-accent);
  background: var(--accent-soft);
  font-size: 1.1rem;
}
.service-shortcut__copy { display: grid; line-height: 1.3; }
strong { color: inherit; font-size: .86rem; }
small { margin-top: .2rem; color: var(--app-text-muted); font-size: .74rem; }
.short { display: none; }
[data-design="line"] .service-shortcut { padding: .5rem; }
[data-design="line"] .service-shortcut__icon { background: transparent; }
@media (max-width: 1215px) {
  .service-shortcut { flex-direction: column; justify-content: center; text-align: center; padding: .65rem .25rem; }
  small { display: none; }
}
@media (max-width: 768px) {
  .full { display: none; }
  .short { display: block; font-size: clamp(.58rem, 2.6vw, .8rem); }
  .service-shortcuts__links { gap: .2rem; }
  .service-shortcut { gap: .2rem; padding-inline: 0; border-radius: .65rem; }
  .service-shortcut__icon { width: 2rem; height: 2rem; font-size: .95rem; }
}
</style>
