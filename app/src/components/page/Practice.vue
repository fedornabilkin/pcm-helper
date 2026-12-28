<script setup lang="ts">
import PracticeSession from '@/pcm/components/PracticeSession.vue'
import {pcmCourse} from '@/pcm/practice/rounds'
</script>

<template lang="pug">
PracticeSession(title="Практикум PCM" :course="pcmCourse")
  | В каждой серии четыре ситуации. Выбирайте ответ, который точнее всего подходит к вопросу.
  br
  | По одной реплике можно заметить фильтр восприятия. Для вывода о личности этого мало.
</template>
