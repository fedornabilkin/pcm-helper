<script setup lang="ts">
import type {ConflictConsequences} from '@/pcm/entity/conflict'

defineProps<{group: ConflictConsequences, detailed?: boolean}>()
</script>

<template lang="pug">
section.consequences(:class="{'is-detailed': detailed}")
  component.group-heading.is-flex.is-align-items-center.mb-2(:is="detailed ? 'h2' : 'h3'")
    span.icon.mr-1
      i.fa(:class="group.icon" aria-hidden="true")
    | {{ group.title }}
  p.example(v-if="detailed") {{ group.example }}
  ul
    li(v-for="effect in group.effects" :key="effect.title")
      template(v-if="detailed")
        h3.has-text-weight-semibold.mb-1 {{ effect.title }}
        p {{ effect.detail }}
      template(v-else) {{ effect.title }}
</template>

<style scoped>
.consequences { color: var(--app-text); overflow-wrap: anywhere; }
.group-heading { font-size: 1rem; font-weight: 700; }
.icon, li::marker { color: var(--app-accent); }
.consequences:not(.is-detailed) ul { padding-left: 1.55rem; list-style: disc; font-size: .92rem; }
.consequences:not(.is-detailed) li + li { margin-top: .2rem; }
.consequences + .consequences, .is-detailed li {
  border-top: 1px solid var(--app-border);
  margin-top: .85rem;
  padding-top: .85rem;
}
.is-detailed .group-heading { font-size: 1.2rem; }
.is-detailed li p { color: var(--app-text-muted); }
</style>
