<script setup>

const props = defineProps(['isActive', 'item'])
const emit = defineEmits(['close'])

const item = props.item

const close = () => {
  emit('close')
}

</script>

<template lang="pug">
.modal(:class="{'is-active': props.isActive}")
  .modal-background
  .modal-card
    header.modal-card-head
      p.modal-card-title Потребности {{ item.personalityType }}
      button.delete(aria-label="Закрыть" @click='close')
    section.modal-card-body
      .need(v-for="need in item.getNeeds()")
        .message.mb-0(:class="item.backgroundColor()")
          .message-body
            | {{ need.title }}
        .examples
          div
            span.icon(:class="item.textColor()")
              i.fa.fa-thumbs-up.fa-lg
            | {{ need.good }}
          div
            span.icon(:class="item.textColor()")
              i.fa.fa-thumbs-down
            | {{ need.bad }}
    footer.modal-card-foot.is-hidden-mobile
      button.button(@click='close' :class="item.backgroundColor()") Закрыть
</template>

<style scoped>
.need + .need { margin-top: 1rem; }
.examples { display: grid; gap: .75rem; margin-top: .75rem; }
@media (min-width: 769px) {
  .examples { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
