import type { VxeGridProps } from '#/adapter/vxe-table';

import {
  STREAM_CREATE_COLUMN_SPECS,
  STREAM_CREATE_GRID_COLUMNS_ALIGN,
  STREAM_CREATE_ROW_HEIGHT,
} from '#/constants/stream_create_const';
import { ALL_GROUP_ID } from '#/constants/stream_group_tree_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import type { StreamGroupTreeNode } from './stream_group_tree';

export interface StreamCreateGroupOption {
  label: string;
  value: string;
}

export interface StreamCreateRow {
  group_id: null | string;
  name: string;
  url: string;
}

export const streamCreateGroupId = (value: null | string | undefined) => value || ALL_GROUP_ID;

export const streamCreateRow = (): StreamCreateRow => ({
  group_id: ALL_GROUP_ID,
  name: '',
  url: '',
});

export const streamCreateGroupOptions = (
  nodes: StreamGroupTreeNode[],
): StreamCreateGroupOption[] => {
  const options = nodes.flatMap((node) =>
    node.type === 'group'
      ? [
          {
            label: node.id === ALL_GROUP_ID ? $t('stream.all') : node.name,
            value: node.id,
          },
          ...streamCreateGroupOptions(node.children),
        ]
      : [],
  );
  return options;
};

export const streamCreateColumnWidths = (containerWidth: number) =>
  columnWidths(STREAM_CREATE_COLUMN_SPECS, containerWidth);

export const streamCreateGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<StreamCreateRow>['columns'] => [
  {
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.name,
    field: 'name',
    minWidth: STREAM_CREATE_COLUMN_SPECS.name.min,
    slots: { default: 'name' },
    title: $t('stream.name'),
    width: widths.name,
  },
  {
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.url,
    field: 'url',
    minWidth: STREAM_CREATE_COLUMN_SPECS.url.min,
    slots: { default: 'url' },
    title: $t('stream.url'),
    width: widths.url,
  },
  {
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.group,
    field: 'group_id',
    minWidth: STREAM_CREATE_COLUMN_SPECS.group.min,
    slots: { default: 'group' },
    title: $t('stream.group'),
    width: widths.group,
  },
  {
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.ops,
    minWidth: STREAM_CREATE_COLUMN_SPECS.ops.min,
    slots: { default: 'ops' },
    title: $t('stream.ops'),
    width: widths.ops,
  },
];

export const streamCreateGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<StreamCreateRow> => ({
  columns: streamCreateGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: { enabled: false },
  rowConfig: { height: STREAM_CREATE_ROW_HEIGHT },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: false,
});
