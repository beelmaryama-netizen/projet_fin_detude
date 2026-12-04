// Public identifiers only. Never derive an association from request headers.
export function passwordAssociations(env = process.env) {
  const raw = env.PASSWORD_ASSOCIATION_ORIGIN?.trim();
  if (!raw) return {};
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash || url.port || !url.hostname.includes('.') || /^[\d.]+$/.test(url.hostname)) {
    throw new Error('PASSWORD_ASSOCIATION_ORIGIN must be a public HTTPS origin without path.');
  }
  const result = {};
  const pkg = env.ANDROID_APPLICATION_ID?.trim();
  const fingerprints = env.ANDROID_SHA256_CERT_FINGERPRINTS?.split(',').map(value => value.trim().toUpperCase()).filter(Boolean) ?? [];
  if (pkg || fingerprints.length) {
    if (!pkg || !/^[a-zA-Z][\w]*(\.[a-zA-Z][\w]*)+$/.test(pkg) || !fingerprints.length || fingerprints.some(value => !/^([A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(value))) {
      throw new Error('Android association requires a valid application ID and SHA-256 signing fingerprints.');
    }
    const relation = ['delegate_permission/common.get_login_creds'];
    result.assetlinks = [
      { relation, target: { namespace: 'web', site: url.origin } },
      { relation, target: { namespace: 'android_app', package_name: pkg, sha256_cert_fingerprints: fingerprints } },
    ];
  }
  const appleId = env.APPLE_APPLICATION_IDENTIFIER?.trim();
  if (appleId) {
    if (!/^[A-Z0-9]{10}\.[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(appleId)) throw new Error('Invalid Apple application-identifier entitlement.');
    result.aasa = { webcredentials: { apps: [appleId] } };
  }
  return result;
}
