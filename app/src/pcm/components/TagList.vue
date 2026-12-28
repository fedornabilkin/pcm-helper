<script setup>
const props = defineProps(['tagclass', 'tags'])
</script>

<template lang="pug">
  .tags
    span.tag(v-for="tag in props.tags" :class="props.tagclass")
      | {{ tag }}
</template>

<style scoped>
.tag { max-width: 100%; white-space: normal; height: auto; padding-block: .25rem; overflow-wrap: anywhere; }
</style>