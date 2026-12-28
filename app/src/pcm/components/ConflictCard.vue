<script setup lang="ts">
import type {ConflictStrategy} from '@/pcm/entity/conflict'
import ConflictConsequences from './ConflictConsequences.vue'

defineProps<{strategy: ConflictStrategy}>()
</script>

<template lang="pug">
router-link.card.conflict-card(
  :to="{name: 'conflictStrategy', params: {slug: strategy.slug}}"
  :aria-labelledby="'title-' + strategy.slug"
)
  header.card-header.is-align-items-center.p-4
    span.icon.is-medium
      i.fa.fa-xl(:class="strategy.icon" aria-hidden="true")
    h2.title.is-5.mb-0(:id="'title-' + strategy.slug") {{ strategy.title }}
    span.icon.ml-auto
      i.fa.fa-arrow-right(aria-hidden="true")
  .card-content.p-4
    p.conflict-summary {{ strategy.summary }}
    ConflictConsequences(v-for="group in strategy.consequences" :key="group.title" :group="group")
</template>

<style scoped>
.conflict-card {
  display: block;
  background: var(--app-surface);
  color: var(--app-text);
  border: 1px solid var(--app-border);
  border-radius: var(--corner, .75rem);
  box-shadow: var(--app-shadow);
  overflow: hidden;
}
.conflict-card:hover, .conflict-card:focus-visible { border-color: var(--app-accent); }
.conflict-card:focus-visible { outline: 3px solid var(--app-accent); outline-offset: 2px; }
.card-header {
  background: var(--wash, color-mix(in srgb, var(--app-accent) 9%, var(--app-surface)));
  color: var(--app-accent);
  gap: .6rem;
  box-shadow: none;
}
.card-header .title { color: var(--app-text); overflow-wrap: anywhere; }
.conflict-summary { color: var(--app-text-muted); line-height: 1.4; margin-bottom: .9rem; }
@media screen and (min-width: 769px) {
  .conflict-summary { min-height: 2.8em; }
}
@media (prefers-reduced-motion: no-preference) {
  .conflict-card, .fa-arrow-right { transition: transform .18s ease, border-color .18s ease; }
  .conflict-card:hover { transform: translateY(-2px); }
  .conflict-card:is(:hover, :focus-visible) .fa-arrow-right { transform: translateX(.2rem); }
}
</style>
