// Both forms use the same server-validated return path when changing modes.
export function loginHref(callbackUrl, recovery = false) {
  const params = new URLSearchParams();
  if (callbackUrl && callbackUrl !== '/') params.set('callbackUrl', callbackUrl);
  if (recovery) params.set('mode', 'fetchPassword');
  const query = params.toString();
  return query ? '/login?' + query : '/login';
}
