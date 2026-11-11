async function configureFooterLabels(strapi) {
  const types = strapi.plugin('content-manager').service('content-types');
  const components = strapi.plugin('content-manager').service('components');
  for (const [service, model, labels] of [
    [types, types.findContentType('api::article.article'), { dates: 'Daty', sources: 'Źródła', illustrationSources: 'Ilustracje', watermark: 'Znak wodny', footerWatermark: 'Znak wodny na końcu artykułu' }],
    [components, components.findComponent('article.dates'), { firstPublishedLabel: 'Opis daty pierwszej publikacji', firstPublished: 'Data pierwszej publikacji artykułu', contentUpdatedLabel: 'Opis daty aktualizacji', contentUpdated: 'Ostatnia aktualizacja treści' }],
    [components, components.findComponent('article.watermark'), { image: 'Grafika', alt: 'Tekst alternatywny (alt)' }],
  ]) {
    const config = await service.findConfiguration(model);
    let changed = false;
    for (const [field, label] of Object.entries(labels)) {
      const edit = config.metadatas?.[field]?.edit;
      if (edit && (!edit.label || edit.label === field)) { edit.label = label; changed = true; }
    }
    if (changed) await service.updateConfiguration(model, config);
  }
}
module.exports = { configureFooterLabels };
