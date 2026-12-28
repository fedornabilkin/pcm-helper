<script setup lang="ts">
import {onMounted} from 'vue'
import ServiceHeading from '@/components/template/ServiceHeading.vue'
import ConflictCard from '@/pcm/components/ConflictCard.vue'
import {conflictStrategies} from '@/pcm/conflictService'

onMounted(() => window.scrollTo(0, 0))
</script>

<template lang="pug">
.container
  ServiceHeading(title="Стратегии разрешения конфликтов")
    | Любая стратегия может пригодиться. В первом списке показано, что может произойти, если прибегать к ней слишком часто, во втором — если почти никогда её не выбирать.
    template(#status)
      router-link.button.is-link.is-light.ml-auto(:to="{name: 'conflictPractice'}")
        span.icon
          i.fa.fa-graduation-cap(aria-hidden="true")
        span Практикум
  p.mb-4 Иногда важно настоять на своём, иногда — уступить. Как заметить, что привычный способ уже мешает договориться?
  .columns.is-multiline.is-centered.filter-grid
    .column.is-half-tablet.is-one-third-fullhd(v-for="strategy in conflictStrategies" :key="strategy.slug")
      ConflictCard(:strategy="strategy")
</template>
