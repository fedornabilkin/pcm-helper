<script setup lang="ts">
import {ref} from 'vue'

const props = defineProps<{id: string}>()
const code = ref<HTMLElement>()
const status = ref<'ready' | 'copied' | 'manual'>('ready')

const copy = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(props.id)
    status.value = 'copied'
  } catch {
    status.value = 'manual'
    if (code.value) window.getSelection()?.selectAllChildren(code.value)
  }
}
</script>

<template lang="pug">
.question-id.is-flex.is-flex-wrap-wrap.is-align-items-center
  button(
    type="button" :aria-label="'Скопировать код вопроса ' + id"
    title="Скопировать код вопроса" @click="copy"
  )
    span(ref="code") {{ id }}
    i.fa(:class="status === 'copied' ? 'fa-check' : 'fa-copy'" aria-hidden="true")
  span(role="status")
    template(v-if="status === 'copied'") Скопировано
    template(v-else-if="status === 'manual'") Скопируйте код вручную
</template>

<style scoped>
.question-id { margin-bottom: .5rem; gap: .5rem; color: var(--app-text-muted); font-size: .8rem; }
.question-id button {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  padding: .25rem .5rem;
  min-height: 2rem;
  border-radius: .4rem;
  background: var(--app-surface-muted);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.question-id button:is(:hover, :focus-visible), .question-id i { color: var(--app-accent); }
.question-id button span { font-family: var(--bulma-family-code); user-select: all; }
</style>
