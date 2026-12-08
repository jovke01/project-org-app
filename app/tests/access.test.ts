import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateKeyPair, SignJWT } from 'jose';
import { isValidAccessToken } from '../src/lib/server/access.ts';

const team = 'example.cloudflareaccess.com';
const { privateKey, publicKey } = await generateKeyPair('RS256');
const keys = async () => publicKey;

function sign(audience: string, issuer = `https://${team}`, expires = '5m', key = privateKey) {
  return new SignJWT()
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime(expires)
    .sign(key);
}

const check = async (token: string, audiences = 'app') =>
  isValidAccessToken(token, team, audiences, keys);

test('accepts a token for this application', async () => {
  assert.equal(await check(await sign('app')), true);
  assert.equal(await check(await sign('preview'), 'app, preview'), true);
});

test('rejects every other token', async () => {
  const stranger = await generateKeyPair('RS256');
  assert.equal(await check(await sign('other')), false);
  assert.equal(await check(await sign('app', 'https://evil.example')), false);
  assert.equal(await check(await sign('app', undefined, '-1m')), false);
  assert.equal(await check(await sign('app', undefined, '5m', stranger.privateKey)), false);
  assert.equal(await check('not-a-token'), false);
});
