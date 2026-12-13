// Garde-fous de l'inscription newsletter, seule entrée publique du site.
import assert from 'node:assert/strict'
import { allowAttempt, lastForwardedIp, normalizeEmail } from '../apps/web/server/utils/newsletter.js'

assert.equal(normalizeEmail(' A@B.fr '), 'a@b.fr')
for (const bad of ['', 'a@b', '<x>@y.fr', 'a b@c.fr', `${'a'.repeat(65)}@b.fr`]) assert.equal(normalizeEmail(bad), '', bad)

// L'IP retenue est celle ajoutée par Traefik en fin d'en-tête, pas celle écrite par le client.
assert.equal(lastForwardedIp('6.6.6.6, 203.0.113.7'), '203.0.113.7')
assert.equal(lastForwardedIp('203.0.113.7'), '203.0.113.7')
assert.equal(lastForwardedIp(undefined), '')

const now = Date.now()
for (let i = 0; i < 5; i++) assert.equal(allowAttempt('test-ip', now), true)
assert.equal(allowAttempt('test-ip', now), false, '6e tentative dans l’heure refusée')
assert.equal(allowAttempt('test-ip', now + 61 * 60 * 1000), true, 'de nouveau autorisé après une heure')

console.log('Newsletter : garde-fous OK')
