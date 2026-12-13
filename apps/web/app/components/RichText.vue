<script setup>
// Segments de texte d'un guide (voir richText dans server/utils/content.js) : liens internes ou affiliés (rel sponsored), gras, italique, code.
defineProps({ parts: { type: Array, default: () => [] } })
</script>

<template>
  <template v-for="(part, index) in parts" :key="index"><NuxtLink v-if="part.to" :to="part.to">{{ part.text }}</NuxtLink><a v-else-if="part.href" :href="part.href" target="_blank" rel="sponsored noopener noreferrer" :data-product-slug="part.productSlug">{{ part.text }}</a><strong v-else-if="part.strong">{{ part.text }}</strong><em v-else-if="part.em">{{ part.text }}</em><code v-else-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template>
</template>
