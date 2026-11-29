import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';

export const STREAM_SELECTION_WIDTH = 48;

export const STREAM_LIST_COLUMN_SPECS = {
  name: { min: 96, percent: 10 },
  url: { min: 180, percent: 24 },
  group: { min: 72, percent: 8 },
  width: { min: 64, percent: 6 },
  height: { min: 72, percent: 8 },
  fps: { min: 56, percent: 5 },
  status: { min: 80, percent: 8 },
  probedAt: { min: 160, percent: 17 },
  ops: { min: 140, percent: 14 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const STREAM_ROW_HEIGHT = 40;

export const ALL_GROUP_ID = '00000000-0000-4000-8000-000000000001';

export const STREAM_GROUP_TREE_WIDTH = 240;

export type StreamGroupLeaf = {
  id: string;
  mount: string;
  name: string;
  record: boolean;
  status: 'offline' | 'online';
  type: 'stream';
};

export type StreamGroupNode = {
  children: StreamGroupTreeNode[];
  id: string;
  name: string;
  type: 'group';
};

export type StreamGroupTreeNode = StreamGroupLeaf | StreamGroupNode;

export const STREAM_GROUP_TREE: StreamGroupNode[] = [
  {
    children: [
      {
        id: '11111111-1111-4000-8000-000000000001',
        mount: 'entrance',
        name: 'cam-entrance',
        record: true,
        status: 'online',
        type: 'stream',
      },
      {
        id: '11111111-1111-4000-8000-000000000002',
        mount: 'parking',
        name: 'cam-parking',
        record: false,
        status: 'offline',
        type: 'stream',
      },
      {
        children: [
          {
            id: '11111111-1111-4000-8000-000000000003',
            mount: 'lobby',
            name: 'cam-lobby',
            record: true,
            status: 'online',
            type: 'stream',
          },
          {
            children: [
              {
                id: '11111111-1111-4000-8000-000000000004',
                mount: 'f1-1',
                name: 'cam-f1-1',
                record: false,
                status: 'online',
                type: 'stream',
              },
            ],
            id: '22222222-2222-4000-8000-000000000002',
            name: 'Floor 1',
            type: 'group',
          },
        ],
        id: '22222222-2222-4000-8000-000000000001',
        name: 'Building A',
        type: 'group',
      },
      {
        children: [
          {
            id: '11111111-1111-4000-8000-000000000005',
            mount: 'gate',
            name: 'cam-gate',
            record: false,
            status: 'offline',
            type: 'stream',
          },
        ],
        id: '22222222-2222-4000-8000-000000000003',
        name: 'Building B',
        type: 'group',
      },
    ],
    id: ALL_GROUP_ID,
    name: 'All',
    type: 'group',
  },
];

export const STREAM_TOOLBAR_ACTIONS = [
  { key: 'create', needsSelection: false },
  { key: 'remove', needsSelection: true },
  { key: 'probe', needsSelection: true },
  { key: 'record', needsSelection: true },
  { key: 'unrecord', needsSelection: true },
  { key: 'mount', needsSelection: true },
  { key: 'unmount', needsSelection: true },
] as const;
