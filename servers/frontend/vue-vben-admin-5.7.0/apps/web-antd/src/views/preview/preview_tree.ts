import type { PreviewNode, PreviewStreamNode } from '#/api/preview/preview';

import { PREVIEW_TREE_BOUND_CLASS } from '#/constants/preview_tree_const';
import { ALL_GROUP_ID } from '#/constants/stream_group_tree_const';

export const previewTreeLabel = (node: PreviewNode, allLabel: string) => {
  const label = node.id === ALL_GROUP_ID ? allLabel : node.name;
  return label;
};

export const previewTreeBound = (node: PreviewNode | undefined, bound: ReadonlySet<string>) => {
  const marked = node?.type === 'stream' && bound.has(node.id);
  const className = marked ? PREVIEW_TREE_BOUND_CLASS : '';
  return className;
};

export const previewTreeStream = (node: PreviewNode | undefined): PreviewStreamNode | undefined => {
  const stream = node?.type === 'stream' ? node : undefined;
  return stream;
};
