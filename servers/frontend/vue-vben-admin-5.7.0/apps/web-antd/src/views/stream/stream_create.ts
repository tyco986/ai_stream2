import type { VxeGridProps } from '#/adapter/vxe-table';
import type { RtspProbe, StreamWrite } from '#/api/stream/stream';
import type { StreamGroupTreeNode } from './stream_group_tree';

import {
  STREAM_CREATE_COLUMN_SPECS,
  STREAM_CREATE_GRID_COLUMNS_ALIGN,
  STREAM_CREATE_OPS,
  STREAM_CREATE_ROW_HEIGHT,
  STREAM_CREATE_VERTICAL_BORDER,
  STREAM_CREATE_SELECTION_WIDTH,
} from '#/constants/stream_create_const';
import { ALL_GROUP_ID } from '#/constants/stream_group_tree_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import { streamOpLook } from './stream';
import type { StreamCellIssue } from './stream_required';
import { streamRequiredCellClassName } from './stream_required';

export interface StreamCreateGroupOption {
  label: string;
  value: string;
}

export interface StreamCreateRow {
  fps: null | number;
  group_id: null | string;
  height: null | number;
  invalid?: { name?: StreamCellIssue; url?: StreamCellIssue };
  name: string;
  probed_at: null | string;
  status: 'offline' | 'online' | null;
  url: string;
  width: null | number;
}

export const streamCreateGroupId = (value: null | string | undefined) => value || ALL_GROUP_ID;

export const streamCreateRow = (): StreamCreateRow => ({
  fps: null,
  group_id: ALL_GROUP_ID,
  height: null,
  name: '',
  probed_at: null,
  status: null,
  url: '',
  width: null,
});

export const streamCreateItem = (row: StreamCreateRow): StreamWrite => ({
  fps: row.fps,
  group_id: streamCreateGroupId(row.group_id),
  height: row.height,
  name: row.name,
  probed_at: row.probed_at,
  status: row.status,
  url: row.url,
  width: row.width,
});

export const streamCreateApplyProbe = (row: StreamCreateRow, probed: RtspProbe | undefined) => {
  row.fps = probed?.fps ?? null;
  row.height = probed?.height ?? null;
  row.probed_at = probed?.probed_at ?? null;
  row.status = probed?.status === 'online' || probed?.status === 'offline' ? probed.status : 'offline';
  row.width = probed?.width ?? null;
};

export const streamCreateOpAppearance = (key: (typeof STREAM_CREATE_OPS)[number], loading: boolean) =>
  streamOpLook(key, key === 'probe' && loading ? 'loading' : 'default');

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
  columnWidths(STREAM_CREATE_COLUMN_SPECS, Math.max(0, containerWidth - STREAM_CREATE_SELECTION_WIDTH));

export const streamCreateGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<StreamCreateRow>['columns'] => [
  {
    align: 'center',
    minWidth: STREAM_CREATE_SELECTION_WIDTH,
    type: 'checkbox',
    width: STREAM_CREATE_SELECTION_WIDTH,
  },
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
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.width,
    field: 'width',
    minWidth: STREAM_CREATE_COLUMN_SPECS.width.min,
    slots: { default: 'width' },
    title: $t('stream.width'),
    width: widths.width,
  },
  {
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.height,
    field: 'height',
    minWidth: STREAM_CREATE_COLUMN_SPECS.height.min,
    slots: { default: 'height' },
    title: $t('stream.height'),
    width: widths.height,
  },
  {
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.fps,
    field: 'fps',
    minWidth: STREAM_CREATE_COLUMN_SPECS.fps.min,
    slots: { default: 'fps' },
    title: $t('stream.fps'),
    width: widths.fps,
  },
  {
    ...STREAM_CREATE_GRID_COLUMNS_ALIGN.status,
    field: 'status',
    minWidth: STREAM_CREATE_COLUMN_SPECS.status.min,
    slots: { default: 'status' },
    title: $t('stream.status'),
    width: widths.status,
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
  border: STREAM_CREATE_VERTICAL_BORDER ? 'full' : false,
  cellClassName: streamRequiredCellClassName,
  columns: streamCreateGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: { enabled: false },
  rowConfig: { height: STREAM_CREATE_ROW_HEIGHT },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: false,
});
