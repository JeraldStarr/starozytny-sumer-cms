// Old articles stored heading decoration as a separate, editable horizontal line.
export function skipLegacyUnderlines(editor) {
  editor.conversion.for('upcast').add(dispatcher => {
    dispatcher.on('element:hr', (event, { viewItem }) => {
      if (!viewItem.hasClass('podkreslenie')) return;
      let previous = viewItem.previousSibling;
      while (previous?.is('$text') && !previous.data.trim()) previous = previous.previousSibling;
      if (previous?.is('element', 'h1') || previous?.is('element', 'h2')) event.stop();
    }, { priority: 'high' });
  });
}
