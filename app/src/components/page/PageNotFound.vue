<script setup>
import {useRouter} from "vue-router";

const router = useRouter()
const goBack = () => {
  router.go(-1)
}
</script>

<template lang="pug">
.container
  button.button.is-light.icon-action(type="button" title="Назад" aria-label="Назад" @click="goBack")
    span.icon
      i.fa.fa-arrow-left(aria-hidden="true")
    span Назад
</template>
