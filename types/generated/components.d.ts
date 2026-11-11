import type { Schema, Struct } from '@strapi/strapi';

export interface ArticleDates extends Struct.ComponentSchema {
  collectionName: 'components_article_dates';
  info: {
    displayName: 'Daty';
  };
  attributes: {
    contentUpdated: Schema.Attribute.Date;
    contentUpdatedLabel: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Ostatnia aktualizacja tre\u015Bci'>;
    firstPublished: Schema.Attribute.Date;
    firstPublishedLabel: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Data pierwszej publikacji artyku\u0142u'>;
  };
}

export interface ArticleWatermark extends Struct.ComponentSchema {
  collectionName: 'components_article_watermarks';
  info: {
    displayName: 'Znak wodny';
  };
  attributes: {
    alt: Schema.Attribute.String & Schema.Attribute.DefaultTo<''>;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
  };
}

export interface NavigationBreadcrumb extends Struct.ComponentSchema {
  collectionName: 'components_navigation_breadcrumbs';
  info: {
    displayName: 'Pozycja nawigacji';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'article.dates': ArticleDates;
      'article.watermark': ArticleWatermark;
      'navigation.breadcrumb': NavigationBreadcrumb;
    }
  }
}
