import type { InjectionKey, Ref } from 'vue';

import type { StreamGroupRaw } from '#/api/stream/stream_group';

import type { StreamGroupNode } from './stream_group_tree';

export type StreamPageApi = {
  loadTree: () => Promise<void>;
  reloadStreams: () => Promise<void>;
  replaceTree: (root: StreamGroupRaw) => void;
  tree: Ref<StreamGroupNode[]>;
};

export const STREAM_PAGE: InjectionKey<StreamPageApi> = Symbol('stream-page');
