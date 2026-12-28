<script setup lang="ts">
import {useRoute} from 'vue-router'
import {PCM_HINT_FILTERS} from '@/networker/entity/graph/pcmHint'

const route = useRoute()
const menu = [
  {name: 'main', label: 'Фильтры восприятия', short: 'Фильтры', icon: 'fa-filter'},
  {name: 'personality', label: 'Части личности', short: 'Личности', icon: 'fa-person-rays'},
  {name: 'interaction', label: 'Стили взаимодействия', short: 'Стили', icon: 'fa-people-arrows'},
  {name: 'channel', label: 'Каналы коммуникации', short: 'Каналы', icon: 'fa-tower-cell'},
  {name: 'mymraCreation', label: 'Мымра-creation', short: 'Мымра', icon: 'fa-ghost'},
]
</script>

<template lang="pug">
header.app-header(:class="{'is-compact': route.meta.compactHeader}")
  .container.is-flex.is-align-items-center
    router-link.brand.is-flex.is-align-items-center.is-gap-2(to="/" aria-label="PCM Helper — на главную")
      svg(viewBox="0 0 40 40" width="36" height="36" aria-hidden="true")
        ellipse(v-for="(filter, index) in PCM_HINT_FILTERS" :key="filter.value" cx="20" cy="10" rx="5.3" ry="9.5" :fill="filter.color" :transform="'rotate(' + index * 60 + ' 20 20)'")
      span PCM Helper
    nav.app-navigation.is-flex(aria-label="Основные разделы")
      router-link(v-for="item in menu" :key="item.name" :to="{name: item.name}" :aria-label="item.label" :title="item.label")
        i.fa(:class="item.icon" aria-hidden="true")
        span.is-hidden-touch {{ item.label }}
        span.is-hidden-desktop {{ item.short }}
  h1.is-sr-only(v-if="route.name === 'page-not-found'") {{ route.meta.title }}
</template>

<style scoped>
.app-header {
  background: var(--app-surface);
  border-bottom: 1px solid var(--app-border);
  margin-bottom: var(--module-gap);
}
.container { width: 92%; justify-content: space-between; gap: .75rem; padding-block: 1rem; }
.brand { font: 800 1.24rem/1.1 system-ui; letter-spacing: -.05em; color: var(--app-text); white-space: nowrap; }
.app-navigation { gap: .3rem; }
.app-navigation a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .5em;
  font-size: clamp(.78rem, 1vw, .95rem);
  font-weight: 600;
  color: var(--app-text-muted);
  padding: .8em;
  border-radius: var(--module-radius);
}
.app-navigation a:hover, .app-navigation .router-link-active {
  background: var(--accent-soft);
  color: var(--app-accent);
}
[data-design="line"] .app-navigation .router-link-active { box-shadow: inset 0 -2px currentColor; }
.is-compact { margin-bottom: 0; }
.is-compact .container { padding: 0; width: 98%; }
.is-compact a { padding-block: .3rem; }
@media (max-width: 1150px) {
  .app-navigation a { padding-inline: .5em; }
}
@media (max-width: 768px) {
  .container { flex-direction: column; padding-block: .75rem; }
  .app-navigation { width: 100%; gap: 0; }
  .app-navigation a { flex: 1; flex-direction: column; font-size: .68rem; padding: .5rem 0; }
  .app-navigation i { font-size: 1rem; }
  .is-compact .container { flex-direction: row; }
  .is-compact span { display: none; }
}
</style>
