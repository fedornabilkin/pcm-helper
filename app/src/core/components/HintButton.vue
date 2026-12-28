<script setup lang="ts">
import {useId} from 'vue'

defineProps<{label: string}>()
const id = useId()
</script>

<template lang="pug">
button.hint-button(type="button" :aria-label="label" :aria-describedby="id" :popovertarget="id")
  i.fa.fa-circle-info(aria-hidden="true")
span.hint-text(:id="id" popover="auto")
  slot
</template>

<style scoped>
.hint-button {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 2rem;
  height: 2rem;
  padding: 0;
  background: transparent;
  color: var(--app-text-muted);
  font-size: 1rem;
  border-radius: 50%;
  cursor: pointer;
}
.hint-button:is(:hover, :focus-visible), .hint-button:has(+ :popover-open) {
  color: var(--app-accent);
  background: var(--app-surface-muted);
}
.hint-text {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(21rem, 92vw);
  max-height: 60dvh;
  overflow: auto;
  padding: .85rem 1rem;
  border: 1px solid var(--app-border);
  border-radius: .75rem;
  box-shadow: 0 .4rem 1.6rem rgb(0 0 0 / 18%);
  background: var(--app-surface);
  color: var(--app-text);
  font: normal .9rem/1.5 var(--bulma-family-primary);
  text-align: left;
  white-space: normal;
  text-transform: none;
  letter-spacing: normal;
}
@supports (position-area: bottom) {
  .hint-text {
    inset: auto;
    position-area: bottom span-all;
    position-try-fallbacks: flip-block;
    justify-self: anchor-center;
    margin: .35rem 4vw;
  }
}
</style>
