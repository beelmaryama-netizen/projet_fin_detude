module.exports = ({ config }) => {
  const androidPackage = process.env.ANDROID_APPLICATION_ID?.trim();
  const iosBundle = process.env.IOS_BUNDLE_IDENTIFIER?.trim();
  const raw = process.env.PASSWORD_ASSOCIATION_ORIGIN?.trim();
  let origin;
  if (raw) {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash || url.port || !url.hostname.includes('.') || /^[\d.]+$/.test(url.hostname)) throw new Error('PASSWORD_ASSOCIATION_ORIGIN must be a public HTTPS origin without path.');
    origin = url.origin;
  }
  return {
    ...config,
    android: { ...config.android, ...(androidPackage ? { package: androidPackage } : {}) },
    ios: {
      ...config.ios,
      ...(iosBundle ? { bundleIdentifier: iosBundle } : {}),
      ...(origin && iosBundle ? { associatedDomains: [...new Set([...(config.ios?.associatedDomains ?? []), `webcredentials:${new URL(origin).hostname}`])] } : {}),
    },
    plugins: [...(config.plugins ?? []), ...(origin && androidPackage ? [['./plugins/withPasswordAssociations', { origin }]] : [])],
  };
};
