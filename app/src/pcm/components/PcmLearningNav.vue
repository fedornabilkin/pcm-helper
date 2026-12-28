<script setup lang="ts">
import {useRoute} from "vue-router";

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
    description: 'Части личности',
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
    h1.title {{ sections.find(section => isActive(section.routeName))?.description }}
    p Наблюдайте за словами и реакциями, чтобы выбрать, как начать разговор.
  .pcm-learning-nav__steps
    .tabs.is-small
      ul
        li(v-for="section in sections" :key="section.routeName" :class="{'is-active': isActive(section.routeName)}")
          router-link(:to="{name: section.routeName}" :title="section.description")
            span.icon.is-small
              i.fa(:class="section.icon" aria-hidden="true")
            span {{ section.label }}
  svg.dialog(viewBox="0 0 300 160" aria-hidden="true")
    g(transform="rotate(-9 115 77)")
      path(fill="currentColor" d="M92 18H137A53 53 0 0 1 137 124H99L65 144 69 119A53 53 0 0 1 92 18Z")
      g(fill="white")
        circle(v-for="x in [84,111,138]" :key="x" :cx="x" cy="71" r="7")
    g.reply(transform="rotate(9 207 94)")
      path(fill="#ffba72" d="M183 54H219A40 40 0 0 1 235 131L239 150 211 134H183A40 40 0 0 1 183 54Z")
      path(d="M183 86v5M216 86v5M187 103q12 13 25 0" fill="none" stroke="#57311f" stroke-width="5" stroke-linecap="round")
    path(fill="currentColor" d="M234 5q0 20 20 20-20 0-20 20 0-20-20-20 20 0 20-20M20 92q0 13 13 13-13 0-13 13 0-13-13-13 13 0 13-13")
    path(stroke="#ffba72" stroke-width="5" stroke-linecap="round" d="M29 24l10 10M17 44l13 3M272 60l12-9")
</template>

<style scoped>
.pcm-learning-nav {
  position: relative;
  padding: clamp(1rem, 2.4vw, 2.25rem);
  margin-bottom: var(--module-gap);
  border-radius: var(--module-radius);
  background: linear-gradient(110deg, var(--accent-soft), var(--app-surface));
  border: 1px solid var(--app-border);
}
.title { font-size: clamp(1.6rem, 3.2vw, 3rem); margin-bottom: .5rem; letter-spacing: -.035em; }
p { color: var(--app-text-muted); max-width: 70%; }
.tabs { margin-top: 1.25rem; padding-block: .2rem; }
.tabs ul { background: transparent; border: 0; flex-wrap: wrap; gap: .45rem; }
.tabs li a {
  background: var(--app-surface);
  color: var(--app-text);
  border: 1px solid var(--app-border);
  border-radius: 2rem;
  padding: .6rem 1rem;
  font-weight: 600;
}
.tabs li.is-active a, .tabs li a:hover { background: var(--app-accent); color: var(--app-surface); border-color: transparent; }
.dialog { position: absolute; right: 4%; top: 50%; transform: translateY(-50%); width: min(25%, 19rem); color: var(--app-accent); }
[data-design="paper"] .pcm-learning-nav { background: transparent; border-width: 1px 0; border-radius: 0; padding-inline: 0; }
[data-design="line"] .pcm-learning-nav { background: var(--app-surface); padding: 1rem; }
[data-design="line"] .title { font-size: 1.75rem; }
[data-design="line"] .dialog { width: 11rem; }
[data-design="line"] .tabs a { border-radius: .25rem; }
@media (max-width: 1023px) {
  .dialog { display: none; }
  p { max-width: none; font-size: .9rem; }
}
@media (max-width: 650px) {
  .tabs ul { display: grid; grid-template-columns: repeat(2, 1fr); gap: .35rem; }
  .tabs li a { min-height: 2.65rem; padding-inline: .1rem; font-size: clamp(.6rem, 2.8vw, .8rem); }
}
@media (prefers-reduced-motion: no-preference) {
  .reply { animation: greet .6s ease-out; }
  @keyframes greet { from { translate: 0 9px; opacity: 0; } }
}
</style>
