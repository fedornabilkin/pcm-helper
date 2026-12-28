<script setup lang="ts">
import TagList from "@/pcm/components/TagList.vue";

const props = defineProps(['item'])
const emit = defineEmits(['openModal'])
const item = props.item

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
  .card.filter-card(:class="item.name" :style="{'--type': 'var(--bulma-' + item.color.bulmaName + ')'}")
    header.card-header(:class="'has-background-' + item.color.bulmaName")
      p.card-header-title {{ item.personalityType }}
      .card-header-icon
        span.icon
          i.fa-xl(:class="headerIcon(item)" style="color:white" aria-hidden='true')
    .card-content
      .media
        .media-left
          figure.image.is-128x128.filter-image
            img(:src="item.img.src" :alt="item.img.alt")
        .media-content
          .content
            p.title.is-5 {{ item.title }}
            p.subtitle.is-6 {{ item.getCharacter() }}

      article.content
        .message(:class="item.backgroundColor()")
          .message-body
            | {{ item.description }}

        p.expression {{ item.getFace() }}
        hr

        tag-list(:tagclass="item.backgroundColor()" :tags="item.keywords")

        p.question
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
      button.card-footer-item(type="button" :class="item.textColor()" @click="openModal(item, 'word')" title="Слова" aria-label="Слова")
        i.fa.is-hidden-tablet.fa-comment-dots(aria-hidden="true")
        span.is-hidden-mobile Слова
      button.card-footer-item(type="button" :class="item.textColor()" @click="openModal(item, 'needs')" title="Потребности" aria-label="Потребности")
        i.fa.is-hidden-tablet.fa-seedling(aria-hidden="true")
        span.is-hidden-mobile Потребности
      button.card-footer-item(type="button" :class="item.textColor()" @click="openModal(item, 'stress')" title="Стресс" aria-label="Стресс")
        i.fa.is-hidden-tablet.fa-life-ring(aria-hidden="true")
        span.is-hidden-mobile Стресс
</template>

<style scoped>
/* ----------------------------------------------
  URL: https://xsgames.co/animatiss
---------------------------------------------- */

[data-design="classic"] .card.dreamer .card-header-title {
  animation: blur-out-contract 12s linear both;
  animation-iteration-count: infinite;
}

@keyframes blur-out-contract {
  0% {transform: scale(1); filter: blur(.01px);}
  20% {transform: scale(0); filter: blur(12px); opacity: 0}
  25% {transform: scale(1); filter: blur(.01px); opacity: 1}
}

[data-design="classic"] .card.rebel .card-header-title{
  transform: rotate(-4deg);
}

[data-design="classic"] .card.rebel .card-header-icon span.icon{
  animation:jello-horizontal 7s linear both;
  animation-iteration-count: infinite;
  animation-delay: .3s;
}

@keyframes jello-horizontal {
  0% {transform: scaleZ(1);}
  3% {transform: scale3d(1.25, .75, 1);}
  4% {transform: scale3d(.75, 1.25, 1);}
  5% {transform: scale3d(1.15, .85, 1);}
  6% {transform: scale3d(.95, 1.05, 1);}
  7% {transform: scale3d(1.05, .95, 1);}
  100% {transform: scaleZ(1);}
}

[data-design="classic"] .card.activist .card-header-title {
  animation: move-right-left 15s linear both;
  animation-iteration-count: infinite;
  animation-delay: .3s;
}

@keyframes move-right-left {
  0% {transform: translateX(0)}
  50% {transform: translateX(50px)}
  100% {transform: translateX(0)}
}

.filter-image img {
  border-radius: 6px;
  object-fit: cover;
}

.filter-card { display: flex; flex-direction: column; }
.filter-card .card-content { flex: 1; }
.filter-card .card-footer-item { min-height: 2.75rem; }
.media-content { overflow: visible; }
@media (max-width: 480px), (min-width: 769px) and (max-width: 980px) {
  .filter-image { width: 4rem; height: auto; }
  .card-content { padding: .9rem; }
  .card-footer-item { padding-inline: .2rem; font-size: .85rem; }
}
@media (prefers-reduced-motion: reduce) {
  .filter-card .card-header .card-header-title, .filter-card .card-header-icon span.icon { animation: none !important; }
}
</style>
