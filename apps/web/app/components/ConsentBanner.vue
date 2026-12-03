<script setup>
const { enabled, bannerOpen, accept, refuse } = useAnalyticsConsent()
</script>

<template>
  <section v-if="enabled && bannerOpen" class="consent-banner" role="region" aria-labelledby="consent-title">
    <div class="container consent-inner">
      <div>
        <h2 id="consent-title">Mesure d’audience</h2>
        <p>Avec votre accord, DomoKlub utilise Google Analytics pour compter les visites et les clics vers les marchands, sans publicité ni profilage. Vous pouvez changer d’avis à tout moment depuis la page <NuxtLink to="/cookies">Cookies</NuxtLink>.</p>
      </div>
      <div class="consent-actions">
        <button type="button" class="button button-outline" @click="refuse">Refuser</button>
        <button type="button" class="button button-outline" @click="accept">Accepter</button>
      </div>
    </div>
  </section>
</template>
