<script setup>
import { productImages, fillsFrame, showProductPhotos } from '~/data/productImages.js'

const props = defineProps({ product: { type: Object, required: true } })
const image = computed(() => showProductPhotos ? productImages[props.product.slug] : null)
</script>

<template>
  <NuxtLink :to="`/produits/${product.slug}`" class="product-card">
    <div v-if="image" class="product-card-photo" :class="{ 'is-fit': !fillsFrame(image) }">
      <img :src="image.src" :alt="image.alt" loading="lazy" decoding="async" :width="image.width" :height="image.height">
    </div>
    <span v-else class="product-icon" aria-hidden="true">◇</span>
    <strong>{{ product.name }}</strong>
    <small>{{ product.brand || 'Marque non renseignée' }} · {{ product.category || 'Catégorie non renseignée' }}</small>
    <span class="product-footer"><span>{{ product.personalReview?.rating ? `Avis personnel · ${product.personalReview.rating.value}/${product.personalReview.rating.best}` : product.personalReview ? 'Avis personnel' : 'Fiche documentaire' }}</span><span aria-hidden="true">↗</span></span>
  </NuxtLink>
</template>
