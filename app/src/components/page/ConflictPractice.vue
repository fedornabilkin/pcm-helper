<script setup lang="ts">
import {onMounted} from 'vue'
import PracticeSession from '@/pcm/components/PracticeSession.vue'
import {conflictCourse} from '@/pcm/practice/conflicts/rounds'

onMounted(() => window.scrollTo(0, 0))
</script>

<template lang="pug">
PracticeSession(title="Практикум по конфликтам" :course="conflictCourse")
  template(#back)
    router-link.icon-text.mb-3(:to="{name: 'conflicts'}")
      span.icon
        i.fa.fa-arrow-left(aria-hidden="true")
      span Все стратегии
  | В серии пять ситуаций. Сначала определите стратегию, затем оцените её применение в продолжении истории. Ситуация засчитывается после двух верных ответов.
</template>

<style scoped>
a { color: var(--app-text); font-weight: 600; min-height: 2.5rem; align-items: center; }
a:hover { text-decoration: underline; }
.fa { color: var(--app-accent); }
</style>
