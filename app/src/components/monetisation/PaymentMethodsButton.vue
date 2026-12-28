<script setup lang="ts">
const paymentLogos = [
  {id: 'sbp', logoPath: '/monetisation/payment-logos/sbp.svg', name: 'СБП'},
  {id: 'yoomoney', logoPath: '/monetisation/payment-logos/yoomoney.svg', name: 'ЮMoney'},
  {id: 'sberpay', logoPath: '/monetisation/payment-logos/sberpay.svg', name: 'SberPay'},
  {id: 'card', logoPath: '/monetisation/payment-logos/card.svg', name: 'Банковская карта'},
]
</script>

<template lang="pug">
.boxb.b
  router-link.payment-methods-button.button(to="/payment" title="Способы оплаты")
    .payment-methods-button__icons
      img.payment-methods-button__icon(
        v-for="item in paymentLogos"
        :key="item.id"
        :src="item.logoPath"
        :alt="item.name"
      )
</template>

<style scoped>
.payment-methods-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  color: inherit;
  text-decoration: none;
}

.payment-methods-button__icons {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.payment-methods-button__icon {
  width: auto;
  max-width: 56px;
  height: 24px;
  object-fit: contain;
  vertical-align: middle;
}

</style>

<style>
.boxb a.button {
  border-radius: 0.6rem;
  border-color: var(--app-surface);
  box-shadow: none;
}

.boxb {
  --border-angle: 0deg;
  border-radius: 0.6rem;
  display: inline-block;
  justify-content: center;
  align-items: center;
  box-shadow: 0 2px 4px hsl(0 0% 0% / 25%);
  animation: border-angle-rotate 4s infinite linear;
  border: 0.1rem solid transparent;
  line-height: 0;
}

.boxb.b {
  background: linear-gradient(var(--app-surface), var(--app-surface)) padding-box,
    conic-gradient(
      from var(--border-angle),
      orange,
      var(--app-surface),
      var(--app-surface),
      var(--app-surface),
      var(--app-surface),
      var(--app-surface),
      var(--app-surface),
      orange
    ) border-box;
}

@keyframes border-angle-rotate {
  from { --border-angle: 0deg; }
  to { --border-angle: 360deg; }
}

@property --border-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

@media screen and (max-width: 480px) {
  .payment-methods-button__icon {
    max-width: 34px;
    height: 20px;
  }

  .payment-methods-button__icons {
    gap: 0.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .boxb { animation: none; }
}
</style>
