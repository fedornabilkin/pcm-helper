<script setup lang="ts">
import {computed} from "vue";
import PaymentMethodsButton from "@/components/monetisation/PaymentMethodsButton.vue";
import PremiumAccessButton from "@/components/monetisation/PremiumAccessButton.vue";
import {useTheme} from "@/core/composable/theme/useTheme";

import {useDesign} from '@/core/composable/theme/useDesign'

const {design, designs, selectDesign} = useDesign()
const {isDarkTheme, toggleTheme} = useTheme()
const themeButtonTitle = computed(() => isDarkTheme.value ? 'Включить светлую тему' : 'Включить тёмную тему')
</script>

<template lang="pug">
footer.footer
  .container
    .is-flex.is-flex-wrap-wrap.is-align-items-center.is-justify-content-space-between.is-gap-3
      .designs.is-flex.is-align-items-center.is-flex-wrap-wrap.is-gap-2
        span.is-size-7.has-text-weight-semibold Дизайн
        .buttons.has-addons.mb-0(role="group" aria-label="Дизайн")
          button.button.is-small.mb-0(
            v-for="option in designs" :key="option.id" type="button"
            :aria-pressed="design === option.id" @click="selectDesign(option.id)"
          )
            span.icon
              i.fa(:class="option.icon" aria-hidden="true")
            span {{ option.label }}
      .is-flex.is-align-items-center.is-flex-wrap-wrap.is-gap-3
        PaymentMethodsButton
        PremiumAccessButton
        a.is-size-7(href="/") pcmhelper.ru © 2025
        button.button.is-light.is-rounded(type="button" :title="themeButtonTitle" :aria-label="themeButtonTitle" @click="toggleTheme")
          span.icon
            i.fa(:class="isDarkTheme ? 'fa-sun' : 'fa-moon'")
</template>

<style scoped>
footer.footer {
  padding: 1.25rem 4%;
  background: var(--app-surface);
  border-top: 1px solid var(--app-border);
}
.designs button { min-height: 2.6rem; }
.designs [aria-pressed=true] {
  background: var(--app-accent);
  color: var(--app-surface);
  border-color: var(--app-accent);
}
</style>
