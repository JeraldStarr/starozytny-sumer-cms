// CKEditor toggles styles independently. Keep the newly selected table variant
// and remove the previous one in the same undo step.
export function tableStyles(editor) {
  const { document } = editor.model;
  document.registerPostFixer(writer => {
    let changed = false;
    for (const change of document.differ.getChanges()) {
      if (change.type !== 'attribute' || change.attributeKey !== 'htmlTableAttributes') continue;
      const previous = change.attributeOldValue?.classes || [];
      for (const table of change.range.getItems({ shallow: true })) {
        if (!table.is('element', 'table')) continue;
        const attrs = table.getAttribute('htmlTableAttributes');
        const classes = attrs?.classes || [];
        if (!classes.includes('table-standard') || !classes.includes('table-info')) continue;
        const remove = previous.includes('table-info') ? 'table-info' : 'table-standard';
        writer.setAttribute('htmlTableAttributes', {
          ...attrs, classes: classes.filter(name => name !== remove),
        }, table);
        changed = true;
      }
    }
    return changed;
  });
}
