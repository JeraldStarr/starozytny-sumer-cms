async function configureFooterLabels(strapi) {
  const types = strapi.plugin('content-manager').service('content-types');
  const components = strapi.plugin('content-manager').service('components');
  for (const [service, model, labels] of [
    [types, types.findContentType('api::link-tooltip.link-tooltip'), { items: 'Dymki' }],
    [components, components.findComponent('navigation.tooltip'), { name: 'Nazwa serwisu', identifier: 'Identyfikator', topText: 'Tekst górny', bottomText: 'Tekst dolny', image: 'Grafika', alt: 'Tekst alternatywny (alt)' }],
    [types, types.findContentType('api::site-setting.site-setting'), {
      showAnalyticsConsent: 'Pokazuj baner zgody na Google Analytics (po wyłączeniu automatyczny pomiar z cookies)',
      backToTopLabel: 'Etykieta odnośnika powrotu na górę',
      headerTitle: 'Tytuł w nagłówku',
      headerSubtitle: 'Podtytuł w nagłówku',
      headerPeriod: 'Zakres dat w nagłówku',
      sitemapLabel: 'Etykieta odnośnika do mapy strony',
      breadcrumbsLabel: 'Tekst przed ścieżką nawigacji',
      breadcrumbsAriaLabel: 'Etykieta dostępności ścieżki nawigacji',
      contactLabel: 'Etykieta odnośnika do kontaktu',
      sourcesHeading: 'Nagłówek sekcji źródeł',
      illustrationsHeading: 'Nagłówek sekcji ilustracji',
      illustrationImageTitle: 'Globalny opis obrazka (title)',
    }],
    [types, types.findContentType('api::article.article'), { dates: 'Daty', sources: 'Źródła', illustrationSources: 'Ilustracje', watermark: 'Znak wodny', footerWatermark: 'Znak wodny na końcu artykułu' }],
    [components, components.findComponent('article.dates'), { firstPublishedLabel: 'Opis daty pierwszej publikacji', firstPublished: 'Data pierwszej publikacji artykułu', contentUpdatedLabel: 'Opis daty aktualizacji', contentUpdated: 'Ostatnia aktualizacja treści' }],
    [components, components.findComponent('article.watermark'), { image: 'Grafika', alt: 'Tekst alternatywny (alt)' }],
  ]) {
    const config = await service.findConfiguration(model);
    let changed = false;
    for (const [field, label] of Object.entries(labels)) {
      const edit = config.metadatas?.[field]?.edit;
      if (edit && (!edit.label || edit.label === field ||
        (field === 'showAnalyticsConsent' && edit.label === 'Pokazuj baner zgody na Google Analytics (po wyłączeniu automatyczny pomiar bez cookies dla nowych osób)'))) { edit.label = label; changed = true; }
    }
    if (changed) await service.updateConfiguration(model, config);
  }
}
module.exports = { configureFooterLabels };
