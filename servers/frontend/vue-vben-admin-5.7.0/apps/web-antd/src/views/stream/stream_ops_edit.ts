import type { VxeGridProps } from '#/adapter/vxe-table';

import {
  STREAM_OPS_EDIT_COLUMN_SPECS,
  STREAM_OPS_EDIT_GRID_COLUMNS_ALIGN,
  STREAM_OPS_EDIT_ROW_HEIGHT,
  STREAM_OPS_EDIT_VERTICAL_BORDER,
} from '#/constants/stream_ops_edit_const';
import { ALL_GROUP_ID } from '#/constants/stream_group_tree_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import type { StreamRow } from './stream';
import type { StreamGroupTreeNode } from './stream_group_tree';

import type { StreamCellIssue } from './stream_required';
import { streamRequiredCellClassName } from './stream_required';

export interface StreamOpsEditRow {
  group_id: string;
  id: string;
  invalid?: { name?: StreamCellIssue; url?: StreamCellIssue };
  name: string;
  url: string;
}

const streamOpsEditGroupIds = (
  nodes: StreamGroupTreeNode[],
  groupName: null | string,
): string[] =>
  nodes.flatMap((node) =>
    node.type === 'group'
      ? [
          ...(node.name === groupName ||
          (node.id === ALL_GROUP_ID &&
            (groupName === null || groupName === $t('stream.all')))
            ? [node.id]
            : []),
          ...streamOpsEditGroupIds(node.children, groupName),
        ]
      : [],
  );

export const streamOpsEditGroupId = (
  nodes: StreamGroupTreeNode[],
  groupName: null | string,
) => streamOpsEditGroupIds(nodes, groupName)[0] ?? ALL_GROUP_ID;

export const streamOpsEditRow = (
  row: StreamRow,
  nodes: StreamGroupTreeNode[],
): StreamOpsEditRow => ({
  group_id: streamOpsEditGroupId(nodes, row.group_name),
  id: row.id,
  name: row.name,
  url: row.url,
});

export const streamOpsEditColumnWidths = (containerWidth: number) =>
  columnWidths(STREAM_OPS_EDIT_COLUMN_SPECS, containerWidth);

export const streamOpsEditGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<StreamOpsEditRow>['columns'] => [
  {
    ...STREAM_OPS_EDIT_GRID_COLUMNS_ALIGN.name,
    field: 'name',
    minWidth: STREAM_OPS_EDIT_COLUMN_SPECS.name.min,
    slots: { default: 'name' },
    title: $t('stream.name'),
    width: widths.name,
  },
  {
    ...STREAM_OPS_EDIT_GRID_COLUMNS_ALIGN.url,
    field: 'url',
    minWidth: STREAM_OPS_EDIT_COLUMN_SPECS.url.min,
    slots: { default: 'url' },
    title: $t('stream.url'),
    width: widths.url,
  },
  {
    ...STREAM_OPS_EDIT_GRID_COLUMNS_ALIGN.group,
    field: 'group_id',
    minWidth: STREAM_OPS_EDIT_COLUMN_SPECS.group.min,
    slots: { default: 'group' },
    title: $t('stream.group'),
    width: widths.group,
  },
];

export const streamOpsEditGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<StreamOpsEditRow> => ({
  border: STREAM_OPS_EDIT_VERTICAL_BORDER ? 'full' : false,
  cellClassName: streamRequiredCellClassName,
  columns: streamOpsEditGridColumns(widths),
  data: [],
  height: 'auto',
  minHeight: STREAM_OPS_EDIT_ROW_HEIGHT,
  pagerConfig: { enabled: false },
  rowConfig: { height: STREAM_OPS_EDIT_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: false,
});
