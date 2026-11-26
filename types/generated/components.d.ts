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

export interface NavigationMenuItem1 extends Struct.ComponentSchema {
  collectionName: 'components_navigation_menu_items_1';
  info: {
    displayName: 'Pozycja menu \u00B7 poziom 1';
  };
  attributes: {
    children: Schema.Attribute.Component<'navigation.menu-item-2', true>;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface NavigationMenuItem2 extends Struct.ComponentSchema {
  collectionName: 'components_navigation_menu_items_2';
  info: {
    displayName: 'Pozycja menu \u00B7 poziom 2';
  };
  attributes: {
    children: Schema.Attribute.Component<'navigation.menu-item-3', true>;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface NavigationMenuItem3 extends Struct.ComponentSchema {
  collectionName: 'components_navigation_menu_items_3';
  info: {
    displayName: 'Pozycja menu \u00B7 poziom 3';
  };
  attributes: {
    children: Schema.Attribute.Component<'navigation.menu-item-4', true>;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface NavigationMenuItem4 extends Struct.ComponentSchema {
  collectionName: 'components_navigation_menu_items_4';
  info: {
    displayName: 'Pozycja menu \u00B7 poziom 4';
  };
  attributes: {
    name: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'article.dates': ArticleDates;
      'article.watermark': ArticleWatermark;
      'navigation.breadcrumb': NavigationBreadcrumb;
      'navigation.menu-item-1': NavigationMenuItem1;
      'navigation.menu-item-2': NavigationMenuItem2;
      'navigation.menu-item-3': NavigationMenuItem3;
      'navigation.menu-item-4': NavigationMenuItem4;
    }
  }
}
