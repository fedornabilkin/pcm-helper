<script setup lang="ts">
import {computed} from "vue";
import PaymentMethodsButton from "@/components/monetisation/PaymentMethodsButton.vue";
import PremiumAccessButton from "@/components/monetisation/PremiumAccessButton.vue";
import {useTheme} from "@/core/composable/theme/useTheme";

import {useDesign} from '@/pcm/useDesign'

const {design, designs, selectDesign} = useDesign()
const {isDarkTheme, toggleTheme} = useTheme()
const themeButtonTitle = computed(() => isDarkTheme.value ? 'Включить светлую тему' : 'Включить тёмную тему')
</script>

<template lang="pug">
footer.footer
  .container
    .is-flex.is-flex-wrap-wrap.is-align-items-center.is-justify-content-space-between.is-gap-3
      .designs(role="group" aria-label="Оформление по фильтру восприятия")
        button.button.is-small.icon-action(
          v-for="option in designs" :key="option.id" type="button"
          :data-palette="option.id" :aria-label="option.label" :title="option.label + ' — ' + option.title"
          :aria-pressed="design === option.id" @click="selectDesign(option.id)"
        )
          span.icon
            i.fa(:class="option.icon" aria-hidden="true")
          span {{ option.label }}
      .footer-tools.is-flex.is-align-items-center.is-flex-wrap-wrap.is-gap-2
        PaymentMethodsButton
        PremiumAccessButton
        a.is-size-7.is-hidden-mobile(href="/") pcmhelper.ru © 2025
        button.button.is-light.is-rounded(type="button" :title="themeButtonTitle" :aria-label="themeButtonTitle" @click="toggleTheme")
          span.icon
            i.fa(:class="isDarkTheme ? 'fa-sun' : 'fa-moon'")
</template>

<style scoped>
footer.footer {
  padding: var(--page-gap) 0;
  background: var(--app-surface);
  border-top: 1px solid var(--app-border);
}
.designs { display: flex; flex-wrap: wrap; gap: .35rem; }
.designs button {
  min-height: 2.6rem;
  padding-inline: .8em;
  border-radius: .65rem;
  background: var(--app-surface);
  color: var(--app-text);
  border-color: var(--app-border);
}
.designs i { color: var(--tone, var(--app-text)); font-size: .95rem; }
.designs button:hover, .designs [aria-pressed=true] {
  border-color: var(--tone, var(--app-text));
  background: color-mix(in srgb, var(--tone, var(--app-text)) 12%, var(--app-surface));
}
.designs [aria-pressed=true] { box-shadow: inset 0 0 0 1px var(--tone, var(--app-text)); font-weight: 700; }
@media (max-width: 768px) {
  .designs { display: grid; width: 100%; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: .25rem; }
  .designs .button { min-width: 0; }
  .footer-tools { width: 100%; }
  .footer-tools > :first-child { margin-right: auto; }
}
</style>
