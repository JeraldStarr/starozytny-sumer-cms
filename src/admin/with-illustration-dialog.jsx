import React, { forwardRef } from 'react';
import IllustrationDialog from './IllustrationDialog';

export default function withIllustrationDialog(Input) {
  return forwardRef(function ArticleEditor(props, ref) {
    return <><Input {...props} ref={ref} />{props.name === 'bodyHtml' && <IllustrationDialog />}</>;
  });
}
