import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

const keySets = new Map<string, JWTVerifyGetKey>();

function remoteKeys(issuer: string): JWTVerifyGetKey {
  let keys = keySets.get(issuer);
  if (!keys) {
    keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    keySets.set(issuer, keys);
  }
  return keys;
}

/**
 * Checks the token Cloudflare Access adds to every request it lets through.
 * `audiences` is one Application Audience (AUD) tag, or several separated by commas.
 */
export async function isValidAccessToken(
  token: string,
  teamDomain: string,
  audiences: string,
  keys?: JWTVerifyGetKey
): Promise<boolean> {
  const issuer = `https://${teamDomain.replace(/^https:\/\//, '').replace(/\/+$/, '')}`;
  try {
    await jwtVerify(token, keys ?? remoteKeys(issuer), {
      issuer,
      audience: audiences.split(',').map((audience) => audience.trim()),
      algorithms: ['RS256'],
      requiredClaims: ['exp']
    });
    return true;
  } catch {
    return false;
  }
}
