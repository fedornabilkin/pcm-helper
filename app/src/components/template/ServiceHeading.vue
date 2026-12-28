<script setup lang="ts">
import HintButton from '@/core/components/HintButton.vue'

defineProps<{title: string}>()
</script>

<template lang="pug">
header.service-heading
  h1.title.is-3.mb-0 {{ title }}
  HintButton(:label="'Подсказка: ' + title")
    slot
  slot(name="status")
</template>

<style scoped>
.service-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .25rem;
  margin-bottom: var(--page-gap);
}
.service-heading h1 { font-size: clamp(1.25rem, 3vw, 2rem); max-width: calc(100% - 2.25rem); }
</style>
