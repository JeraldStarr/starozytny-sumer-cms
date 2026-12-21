// Preview-only rules: never imported by Nuxt or written into article HTML.
export const articleEditorStyles = `
  .ck { --ck-editor-min-height: 500px; }
  .article-toc-dialog .ck-dialog__content {
    display: grid;
    gap: 12px;
    padding: 16px;
    width: min(28rem, 80vw);
    max-height: 55vh;
    overflow-y: auto;
  }
  .article-toc-dialog input.ck-input,
  .article-toc-dialog select.ck-input { width: 100%; }

  .ck.ck-content { line-height: 1.6; overflow-wrap: break-word; }
  .ck.ck-content details.article-details { margin: 1em 0; padding: 12px; border: 1px solid #bbb; }
  .ck.ck-content details.article-details > summary { font-weight: bold; cursor: text; list-style: none; }
  .ck.ck-content details.article-details > summary:has(> br:only-child)::before { content: "Tytuł sekcji"; color: #777; }
  .ck.ck-content details.article-details::before { content: "Domyślnie zwinięta"; color: #666; font-size: .8em; }
  .ck.ck-content details.article-details[data-default-open="true"]::before { content: "Domyślnie rozwinięta"; }
  .ck.ck-content hr {
    border: 1px solid lightgray;
    height: 0;
  }
  /* CKEditor keeps a filler break in an empty editable heading. */
  .ck.ck-content :is(h1, h2):not(:empty, :has(> br[data-cke-filler]:only-child), :has(+ hr, + .ck-horizontal-line))::after {
    content: "";
    display: block;
    height: 0;
    margin: .5rem 0;
    border: 1px solid lightgray;
  }
  .ck.ck-content p.download:not(:empty):not(:has(> br[data-cke-filler]:only-child)) {
    background: #fdfde6;
    border: 1px solid #888;
    color: #222;
    padding: .5rem;
  }
  .ck.ck-content .wstep { font-weight: 600; color: #a67f00; }
  .ck.ck-content .daty_zrodla { font-size: .85em; opacity: .85; }

  /* Editing is linear: legacy floats and inline image widths must not
     squeeze captions or make subsequent paragraphs flow alongside images. */
  .ck.ck-content figure.table {
    display: block;
    max-width: 100%;
    overflow-x: auto;
  }
  .ck.ck-content figure.table table {
    margin: auto;
    width: auto;
    color: #222;
    background: white;
    border-collapse: collapse;
  }
  .ck.ck-content figure.table :is(th, td) {
    border: 1px solid #222;
    padding: 6px 10px;
    text-align: center;
  }
  .ck.ck-content figure.table table:not(.table-info) tbody tr:nth-child(odd) { background: #e5e7ea; }
  .ck.ck-content figure.table table.table-info { width: 75%; }
  .ck.ck-content figure.table .table-info :is(th, td) { padding: 1em; }
  .ck.ck-content figure.table th { background: #d3d9df; }
  .ck.ck-content figure.table table:not(.table-info) > tbody > tr > th { background: transparent; }
  .ck.ck-content figure.table figcaption { display: block; text-align: center; }

  .ck.ck-content figure.image,
  .ck.ck-content figure:not(.table):has(> figcaption) {
    display: block;
    position: relative;
    float: none !important;
    clear: both;
    box-sizing: border-box;
    width: auto !important;
    min-width: 0;
    max-width: 100%;
    margin: 1.5rem 0;
  }

  .ck.ck-content figure.image > a { display: block; }
  .ck.ck-content figure.image img,
  .ck.ck-content figure:not(.table):has(> figcaption) img {
    display: block;
    float: none;
    width: auto !important;
    max-width: 100%;
    height: auto;
    max-height: 420px;
    object-fit: contain;
    margin: 0 auto;
  }

  .ck.ck-content figure:not(.table) > figcaption {
    display: block;
    position: static;
    float: none;
    box-sizing: border-box;
    width: auto;
    min-width: 0;
    max-width: none;
    margin: .5rem 0 0;
    padding: .5rem .75rem;
    white-space: normal;
    word-break: normal;
    overflow-wrap: break-word;
    text-align: left;
    font-size: .9em;
    line-height: 1.5;
  }

  .ck.ck-content .plywaPrawo,
  .ck.ck-content .plywaLewo {
    float: none !important;
    clear: both;
    margin-left: 0;
    margin-right: 0;
  }

  .ck.ck-content .article-gallery { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px; }
  .ck.ck-content .article-gallery img { width: 80px; height: 80px; object-fit: contain; pointer-events: none; }
  .ck.ck-content .article-toc,
  .ck.ck-content .notes,
  .ck.ck-content .notes_right,
  .ck.ck-content .quote {
    display: flow-root;
    float: none !important;
    clear: both;
    box-sizing: border-box;
    width: auto !important;
    max-width: 100%;
    margin: 1.5rem 0;
    padding: 1rem;
    border: 1px solid var(--ck-color-base-border);
    border-radius: 4px;
    background: var(--ck-color-base-foreground);
    color: inherit;
  }

  .ck.ck-content .naglowek_notes {
    margin: .75rem 0;
    font-size: 1em;
    font-weight: 600;
    text-align: left;
  }
  .ck.ck-content .notes ol,
  .ck.ck-content .notes ul,
  .ck.ck-content .notes_right ol,
  .ck.ck-content .notes_right ul {
    margin: .5rem 0 1rem;
    padding-left: 1.75rem;
  }
  .ck.ck-content .notes p,
  .ck.ck-content .notes_right p { margin: .5rem 0; }
  .ck.ck-content img.malyDingir,
  .ck.ck-content img.dingir,
  .ck.ck-content .malyDingir img,
  .ck.ck-content .dingir img { width: 35px !important; }
  .ck.ck-content .article-footer,
  .ck.ck-content .gora_strony { clear: both; }
`;
