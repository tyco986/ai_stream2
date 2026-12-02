import type { VxeGridProps } from '#/adapter/vxe-table';

import {
  STREAM_GROUP_CREATE_COLUMN_SPECS,
  STREAM_GROUP_CREATE_GRID_COLUMNS_ALIGN,
  STREAM_GROUP_CREATE_ROW_HEIGHT,
  STREAM_GROUP_CREATE_SELECTION_WIDTH,
} from '#/constants/stream_group_create_const';
import { ALL_GROUP_ID } from '#/constants/stream_group_tree_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import type { StreamGroupNode, StreamGroupTreeNode } from './stream_group_tree';

export interface StreamGroupCreateRow {
  added: boolean;
  group_name: string;
  id: string;
  name: string;
}

export interface StreamGroupFormPayload {
  group: StreamGroupNode;
  mode: 'create' | 'edit';
}

const streamGroupCreateChildRows = (
  nodes: StreamGroupTreeNode[],
  groupName: string,
): StreamGroupCreateRow[] =>
  nodes.flatMap((node) =>
    node.type === 'stream'
      ? [
          {
            added: false,
            group_name: groupName,
            id: node.id,
            name: node.name,
          },
        ]
      : streamGroupCreateChildRows(
          node.children,
          node.id === ALL_GROUP_ID ? $t('stream.all') : node.name,
        ),
  );

export const streamGroupCreateCandidates = (nodes: StreamGroupTreeNode[]) =>
  streamGroupCreateChildRows(nodes, $t('stream.all'));

export const streamGroupCreateMoved = (
  source: StreamGroupCreateRow[],
  target: StreamGroupCreateRow[],
  selectedIds: string[],
  added: boolean,
) => {
  const selected = new Set(selectedIds);
  const moved = {
    source: source.filter((row) => !selected.has(row.id)),
    target: [
      ...target,
      ...source
        .filter((row) => selected.has(row.id))
        .map((row) => ({ ...row, added })),
    ],
  };
  return moved;
};

export const streamGroupCreateRowClass = (row: StreamGroupCreateRow) =>
  row.added ? 'text-success' : '';

export const streamGroupMemberRow = (row: {
  group_name: string;
  id: string;
  name: string;
}): StreamGroupCreateRow => ({
  added: false,
  group_name: row.group_name,
  id: row.id,
  name: row.name,
});

export const streamGroupMembersChanged = (current: string[], initial: string[]) =>
  [...current].sort().join('\0') !== [...initial].sort().join('\0');

export const streamGroupCreateColumnWidths = (containerWidth: number) =>
  columnWidths(
    STREAM_GROUP_CREATE_COLUMN_SPECS,
    Math.max(0, containerWidth - STREAM_GROUP_CREATE_SELECTION_WIDTH),
  );

export const streamGroupCreateGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<StreamGroupCreateRow>['columns'] => [
  {
    align: 'center',
    minWidth: STREAM_GROUP_CREATE_SELECTION_WIDTH,
    type: 'checkbox',
    width: STREAM_GROUP_CREATE_SELECTION_WIDTH,
  },
  {
    ...STREAM_GROUP_CREATE_GRID_COLUMNS_ALIGN.name,
    field: 'name',
    minWidth: STREAM_GROUP_CREATE_COLUMN_SPECS.name.min,
    slots: { default: 'name' },
    title: $t('stream.name'),
    width: widths.name,
  },
  {
    ...STREAM_GROUP_CREATE_GRID_COLUMNS_ALIGN.group,
    field: 'group_name',
    minWidth: STREAM_GROUP_CREATE_COLUMN_SPECS.group.min,
    slots: { default: 'group' },
    title: $t('stream.group'),
    width: widths.group,
  },
];

export const streamGroupCreateGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<StreamGroupCreateRow> => ({
  columns: streamGroupCreateGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: { enabled: false },
  rowConfig: { height: STREAM_GROUP_CREATE_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
});
