<script setup>
defineProps({ personalReview: { type: Boolean, default: false } })
</script>

<template>
  <p class="mt-8 text-sm">
    Rédigé avec l’aide d’une IA, relu et validé par Gérald.<template v-if="personalReview"> Le retour d’usage s’appuie sur ses notes.</template> <NuxtLink to="/methodologie#ia" class="text-link">Notre méthode</NuxtLink>
  </p>
</template>
