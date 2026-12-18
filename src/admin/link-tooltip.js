import { View, FormRowView } from 'ckeditor5';

async function loadOptions() {
  const response = await fetch((window.strapi?.backendURL || '') + '/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'query LinkOptions { linkTooltips { identifier name } }' }),
  });
  const result = await response.json();
  if (!response.ok || !result.data?.linkTooltips) throw new Error('Dymki niedostępne');
  return result.data.linkTooltips;
}

class LinkField extends View {
  constructor(locale, label, checkbox = false) {
    super(locale);
    this.setTemplate({
      tag: 'label',
      attributes: { class: 'ck', style: { display: 'flex', gap: '6px', alignItems: 'center', width: '100%' } },
      children: [
        { text: label },
        checkbox ? { tag: 'input', attributes: { type: 'checkbox' } } :
          { tag: 'select', attributes: { class: 'ck ck-input', style: { flex: '1', minWidth: '0' } } },
      ],
    });
  }
  get input() { return this.element.lastElementChild; }
  focus() { this.input.focus(); }
}

export function addTooltipFields(editor, form) {
  const choice = new LinkField(editor.locale, 'Dymek informacyjny');
  const tab = new LinkField(editor.locale, 'Otwórz w nowej karcie', true);
  let generation = 0;
  let preferredTab = false;
  let followUrl = false;
  // Preserve the preset's external-link default until the author changes it.
  function syncUrl() {
    if (!followUrl) return;
    const url = form.urlInputView.fieldView.element.value.trim();
    preferredTab = /^(?:https?:)?\/\//i.test(url) || /^[^/:\s]+\.[^/:\s]+/.test(url);
    refreshTab();
  }
  function refreshTab() {
    tab.input.disabled = Boolean(choice.input.value);
    tab.input.checked = tab.input.disabled || preferredTab;
  }
  for (const field of [choice, tab]) {
    form.children.add(new FormRowView(editor.locale, { children: [field], class: 'ck-link-form__row' }));
    const register = () => {
      form._focusables.add(field);
      form.focusTracker.add(field.input);
      if (field === tab) form.urlInputView.fieldView.element.addEventListener('input', syncUrl);
      field.input.addEventListener('change', () => {
        if (field === tab) {
          followUrl = false;
          preferredTab = tab.input.checked;
        }
        refreshTab();
      });
    };
    if (form.isRendered) register();
    else form.on('render', register, { priority: 'low' });
  }
  return {
    async open(attributes) {
      const current = ++generation;
      const select = choice.input;
      const id = attributes?.['data-tooltip'] || '';
      preferredTab = attributes?.target === '_blank';
      followUrl = !editor.commands.get('link').value;
      syncUrl();
      select.replaceChildren(new Option('Bez dymka', ''));
      if (id) select.add(new Option(id, id));
      select.value = id;
      refreshTab();
      try {
        const options = await loadOptions();
        if (generation !== current || editor.state === 'destroyed') return;
        const selected = select.value;
        select.replaceChildren(new Option('Bez dymka', ''));
        for (const item of options) select.add(new Option(item.name, '#' + item.identifier));
        if (id && !options.some(item => '#' + item.identifier === id)) {
          select.add(new Option(id + ' (nieopublikowany)', id));
        }
        select.value = selected;
      } catch {
        if (generation !== current) return;
        const error = new Option('Nie udało się pobrać dymków', '');
        error.disabled = true;
        select.add(error);
      }
    },
    read() { return { tooltip: choice.input.value, newTab: tab.input.checked }; },
  };
}

export function updateLinkOptions(existing, { tooltip, newTab }) {
  const attributes = { ...existing?.attributes };
  const classes = new Set(existing?.classes);
  const rel = new Set((attributes.rel || '').split(/\s+/).filter(Boolean));
  if (tooltip) {
    attributes['data-tooltip'] = tooltip;
    classes.add('wyzwalacz');
  } else {
    delete attributes['data-tooltip'];
    classes.delete('wyzwalacz');
  }
  if (tooltip || newTab) {
    attributes.target = '_blank';
    rel.delete('opener');
    rel.add('noopener');
    rel.add('noreferrer');
  } else if (attributes.target === '_blank') {
    delete attributes.target;
    rel.delete('noopener');
    rel.delete('noreferrer');
  }
  if (rel.size) attributes.rel = [...rel].join(' ');
  else delete attributes.rel;
  return { ...existing, attributes, classes: [...classes] };
}
