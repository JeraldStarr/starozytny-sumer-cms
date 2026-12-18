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

export interface NavigationTooltip extends Struct.ComponentSchema {
  collectionName: 'components_navigation_tooltips';
  info: {
    displayName: 'Dymek';
  };
  attributes: {
    alt: Schema.Attribute.String;
    bottomText: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Klikni\u0119cie spowoduje otwarcie nowej karty'>;
    identifier: Schema.Attribute.String & Schema.Attribute.Required;
    image: Schema.Attribute.Media<'images'>;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 100;
      }>;
    topText: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Artyku\u0142 znajduje si\u0119 w zewn\u0119trznym serwisie:'>;
  };
}

export interface SidebarEntry extends Struct.ComponentSchema {
  collectionName: 'components_sidebar_entries';
  info: {
    displayName: 'Wpis panelu';
  };
  attributes: {
    date: Schema.Attribute.Date;
    excerpt: Schema.Attribute.Text;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SidebarWatermark extends Struct.ComponentSchema {
  collectionName: 'components_sidebar_watermarks';
  info: {
    displayName: 'Ozdoba panelu';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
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
      'navigation.tooltip': NavigationTooltip;
      'sidebar.entry': SidebarEntry;
      'sidebar.watermark': SidebarWatermark;
    }
  }
}
