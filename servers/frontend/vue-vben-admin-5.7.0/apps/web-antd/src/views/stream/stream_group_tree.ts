import type { StreamGroupRaw } from '#/api/stream/stream_group';

export type StreamGroupLeaf = {
  id: string;
  mount: boolean;
  name: string;
  record: boolean;
  status: 'offline' | 'online';
  type: 'stream';
};

export type StreamGroupNode = {
  children: StreamGroupTreeNode[];
  id: string;
  name: string;
  parent_id: null | string;
  type: 'group';
};

export type StreamGroupTreeNode = StreamGroupLeaf | StreamGroupNode;

export const streamGroupTreeWithParent = (
  node: StreamGroupRaw,
  parentId: null | string,
): StreamGroupTreeNode => {
  const result =
    node.type === 'group'
      ? {
          children: node.children.map((child) => streamGroupTreeWithParent(child, node.id)),
          id: node.id,
          name: node.name,
          parent_id: parentId,
          type: 'group' as const,
        }
      : {
          id: node.id,
          mount: node.mount,
          name: node.name,
          record: node.record,
          status: node.status,
          type: 'stream' as const,
        };
  return result;
};
