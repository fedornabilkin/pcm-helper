<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import {getConflictStrategy} from '@/pcm/conflictService'
import ConflictConsequences from '@/pcm/components/ConflictConsequences.vue'

const props = defineProps<{slug: string}>()
const strategy = computed(() => getConflictStrategy(props.slug))
const heading = ref<HTMLHeadingElement>()

watch([strategy, heading], ([item, element]) => {
  if (!element) return
  document.title = 'PCM Helper. ' + (item?.title ?? 'Стратегия не найдена')
  element.focus({preventScroll: true})
  window.scrollTo(0, 0)
}, {flush: 'post'})
</script>

<template lang="pug">
.container.conflict-detail
  router-link.back-link.icon-text(:to="{name: 'conflicts'}")
    span.icon
      i.fa.fa-arrow-left(aria-hidden="true")
    span Все стратегии
  h1.title.is-3.mt-3.mb-4(ref="heading" tabindex="-1")
    i.fa.mr-3(v-if="strategy" :class="strategy.icon" aria-hidden="true")
    | {{ strategy?.title ?? 'Стратегия не найдена' }}
  template(v-if="strategy")
    .columns.is-multiline
      .column.is-half-tablet
        section.card.p-5
          p.has-text-weight-semibold.mb-2 {{ strategy.summary }}
          p {{ strategy.description }}
          h2.title.is-5.mt-4.mb-2 Когда уместно
          p {{ strategy.when }}
      .column.is-half-tablet
        section.card.p-5
          h2.title.is-5.mb-3 Пример разговора
          blockquote.mb-3
            p(v-for="line in strategy.dialogue" :key="line") — {{ line }}
          p {{ strategy.outcome }}
      .column.is-half-tablet(v-for="group in strategy.consequences" :key="group.title")
        ConflictConsequences.card.p-5(:group="group" detailed)
    section.card.question.p-5.mt-4
      h2.title.is-5.mb-2
        i.fa.fa-comment-dots.mr-2(aria-hidden="true")
        | Вопрос к себе
      p {{ strategy.question }}
    router-link.back-link.icon-text.mt-4(:to="{name: 'conflicts'}")
      span.icon
        i.fa.fa-arrow-left(aria-hidden="true")
      span Все стратегии
  p(v-else) Проверьте адрес или выберите стратегию из списка.
</template>

<style scoped>
.conflict-detail { overflow-wrap: anywhere; max-width: 1120px; }
.back-link {
  color: color-mix(in srgb, var(--app-accent) 65%, var(--app-text));
  align-items: center;
  min-height: 2.5rem;
  font-weight: 600;
}
.back-link:hover { text-decoration: underline; }
.fa { color: var(--app-accent); }
h1.title { font-size: clamp(1.4rem, 3vw, 2rem); outline: none; }
.card {
  color: var(--app-text);
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--corner, .75rem);
  box-shadow: var(--app-shadow);
}
blockquote {
  padding-left: 1rem;
  border-left: 3px solid var(--app-accent);
}
blockquote p + p { margin-top: .45rem; }
.question { background: var(--wash, color-mix(in srgb, var(--app-accent) 8%, var(--app-surface))); }
@media screen and (max-width: 768px) {
  .card.p-5 { padding: 1rem !important; }
}
</style>
