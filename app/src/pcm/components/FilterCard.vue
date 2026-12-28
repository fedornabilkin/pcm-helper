<script setup lang="ts">
import TagList from "@/pcm/components/TagList.vue";

const props = defineProps(['item'])
const emit = defineEmits(['openModal'])
const item = props.item

const bgTag = (item) => {
  return item.backgroundColor()
}

const headerIcon = (item) => {
  const icons = {
    logic: 'fa-solid fa-face-meh',
    persistent: 'fa-solid fa-face-grimace',
    soulful: 'fa-solid fa-face-kiss-wink-heart',
    dreamer: 'fa-solid fa-face-grin-stars',
    rebel: 'fa-solid fa-face-grin-tongue-wink',
    activist: 'fa-solid fa-face-grin-wide',
  }
  return icons[item.name]
}

const openModal = (item, type) => {
  emit('openModal', item, type)
}
</script>

<template lang="pug">
  .card.filter-card(:style="{'--type': 'var(--bulma-' + item.color.bulmaName + ')'}")
    header.card-header
      p.card-header-title {{ item.personalityType }}
      .card-header-icon
        span.icon
          i.fa-xl(:class="headerIcon(item)" aria-hidden='true')
    .card-content
      .media
        .media-left
          figure.image.filter-image
            img(:src="item.img.src" :alt="item.img.alt")
        .media-content
          .content
            p.title.is-5 {{ item.title }}
            p.subtitle.is-6 {{ item.getCharacter() }}

      article.content
        p {{ item.description }}

        p {{ item.getFace() }}
        hr

        tag-list(:tagclass="bgTag(item) + ' is-light'" :tags="item.keywords")

        p
          span.icon(title="Витальный вопрос")
            i.fa.fa-question-circle(:class="item.textColor()" aria-hidden='true')
          | {{ item.question }}
        p
          span.icon(title="Способности")
            i.fa.fa-wand-magic-sparkles(:class="item.textColor()" aria-hidden='true')
          | {{ item.skill }}
        p
          span.icon(title="Восприятие")
            i.fa.fa-eye(:class="item.textColor()" aria-hidden='true')
          | {{ item.getPerception() }}
        p
          span.icon(title="Использовать")
            i.fa.fa-user-check(:class="item.textColor()" aria-hidden='true')
          | {{ item.getUse() }}
    footer.card-footer
      button.card-footer-item(type="button" @click="openModal(item, 'word')") Слова
      button.card-footer-item(type="button" @click="openModal(item, 'needs')") Потребности
      button.card-footer-item(type="button" @click="openModal(item, 'stress')") Стресс
</template>

<style scoped>
.filter-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  --tint: color-mix(in srgb, var(--type) 14%, var(--app-surface));
  --ink: color-mix(in srgb, var(--type) 48%, var(--app-text));
}
.filter-card :deep(.tag) { max-width: 100%; white-space: normal; height: auto; padding-block: .25rem; overflow-wrap: anywhere; }
.card-header {
  background: var(--tint);
  border-radius: var(--module-radius) var(--module-radius) 0 0;
  box-shadow: none;
  padding: .2rem .4rem;
}
.card-header-title { font-size: 1.15rem; color: var(--ink); }
.card-header-icon { color: var(--ink); }
.card-content { flex: 1; padding: var(--module-gap); font-size: .94rem; line-height: 1.6; }
.media { align-items: center; }
.media-content { overflow: visible; }
.subtitle { color: var(--app-text-muted); font-size: .9rem; }
.filter-image { width: clamp(4rem, 7vw, 6rem); }
.filter-image img { border-radius: var(--module-radius); }
.card-footer-item { color: var(--ink); font-weight: 600; padding: .85rem .2rem; font-size: .86rem; }
.card-footer-item:hover { background: var(--tint); }
[data-design="paper"] .card-header { background: transparent; border-bottom: 2px solid var(--type); }
[data-design="paper"] .card-header-title { font: bold 1.5rem Georgia, serif; }
[data-design="paper"] img { border-radius: 50%; }
[data-design="line"] .card-header { background: transparent; border-left: 5px solid var(--type); border-bottom: 1px solid var(--app-border); }
[data-design="line"] .filter-image { width: 4rem; }
@media (prefers-reduced-motion: no-preference) {
  .card-header-icon { transition: transform .2s; }
  .filter-card:hover .card-header-icon { transform: rotate(9deg) scale(1.1); }
}
</style>
