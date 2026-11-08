import type { Schema, Struct } from '@strapi/strapi';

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
      'navigation.breadcrumb': NavigationBreadcrumb;
    }
  }
}
