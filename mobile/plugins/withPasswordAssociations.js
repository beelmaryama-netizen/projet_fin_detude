const { withAndroidManifest, withStringsXml, AndroidConfig } = require('expo/config-plugins');

module.exports = (config, { origin }) => {
  config = withStringsXml(config, mod => {
    const resources = mod.modResults.resources;
    resources.string = (resources.string ?? []).filter(item => item.$.name !== 'asset_statements');
    resources.string.push({
      $: { name: 'asset_statements', translatable: 'false' },
      _: JSON.stringify([{ include: `${origin}/.well-known/assetlinks.json` }]).replace(/"/g, '\\"'),
    });
    return mod;
  });
  return withAndroidManifest(config, mod => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(application, 'asset_statements', '@string/asset_statements', 'resource');
    return mod;
  });
};
