import type { VxeGridProps } from '#/adapter/vxe-table';

import type { StreamList, StreamRecord } from '#/api/stream/stream';

import { TOOLTIP_ENTER_DELAY } from '#/constants/global_const';
import {
  STREAM_GRID_COLUMNS_ALIGN,
  STREAM_LIST_COLUMN_SPECS,
  STREAM_OPS_VISUAL,
  STREAM_PAGE_SIZE,
  STREAM_ROW_HEIGHT,
  STREAM_VERTICAL_BORDER,
  STREAM_SELECTION_WIDTH,
} from '#/constants/stream_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

export type StreamRow = StreamRecord;

type StreamQuery = (params: {
  page: { currentPage: number; pageSize: number };
}) => Promise<StreamList>;

export const streamOpState = (
  row: StreamRow,
  key: keyof typeof STREAM_OPS_VISUAL,
) => {
  const flags = {
    edit: undefined,
    mount: row.mount ? 'active' : undefined,
    probe: undefined,
    record: row.record ? 'active' : undefined,
    remove: undefined,
  } as const;
  const state = flags[key] ?? 'default';
  return state;
};

export const streamOpLook = (
  key: keyof typeof STREAM_OPS_VISUAL,
  state: 'active' | 'default' | 'degrade' | 'loading',
) => {
  const visual = STREAM_OPS_VISUAL[key];
  const overlay = {
    active: 'active' in visual ? visual.active : undefined,
    default: undefined,
    degrade: 'degrade' in visual ? visual.degrade : undefined,
    loading: 'loading' in visual ? visual.loading : undefined,
  }[state];
  const look = { ...visual.default, ...overlay };
  return look;
};

export const streamOpAppearance = (row: StreamRow, key: keyof typeof STREAM_OPS_VISUAL) =>
  streamOpLook(key, streamOpState(row, key));

export const streamColumnWidths = (containerWidth: number) =>
  columnWidths(STREAM_LIST_COLUMN_SPECS, Math.max(0, containerWidth - STREAM_SELECTION_WIDTH));

export const streamGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<StreamRow>['columns'] => [
  { align: 'center', minWidth: STREAM_SELECTION_WIDTH, type: 'checkbox', width: STREAM_SELECTION_WIDTH },
  { ...STREAM_GRID_COLUMNS_ALIGN.name, field: 'name', minWidth: STREAM_LIST_COLUMN_SPECS.name.min, title: $t('stream.name'), width: widths.name },
  { ...STREAM_GRID_COLUMNS_ALIGN.url, field: 'url', minWidth: STREAM_LIST_COLUMN_SPECS.url.min, title: $t('stream.url'), width: widths.url },
  { ...STREAM_GRID_COLUMNS_ALIGN.group, field: 'group_name', minWidth: STREAM_LIST_COLUMN_SPECS.group.min, title: $t('stream.group'), width: widths.group },
  { ...STREAM_GRID_COLUMNS_ALIGN.width, field: 'width', minWidth: STREAM_LIST_COLUMN_SPECS.width.min, title: $t('stream.width'), width: widths.width },
  { ...STREAM_GRID_COLUMNS_ALIGN.height, field: 'height', minWidth: STREAM_LIST_COLUMN_SPECS.height.min, title: $t('stream.height'), width: widths.height },
  { ...STREAM_GRID_COLUMNS_ALIGN.fps, field: 'fps', minWidth: STREAM_LIST_COLUMN_SPECS.fps.min, title: $t('stream.fps'), width: widths.fps },
  { ...STREAM_GRID_COLUMNS_ALIGN.status, field: 'status', minWidth: STREAM_LIST_COLUMN_SPECS.status.min, slots: { default: 'status' }, title: $t('stream.status'), width: widths.status },
  { ...STREAM_GRID_COLUMNS_ALIGN.probedAt, field: 'probed_at', minWidth: STREAM_LIST_COLUMN_SPECS.probedAt.min, slots: { default: 'probedAt' }, title: $t('stream.probedAt'), width: widths.probedAt },
  { ...STREAM_GRID_COLUMNS_ALIGN.ops, minWidth: STREAM_LIST_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('stream.ops'), width: widths.ops },
];

export const streamGridOptions = (
  widths: Record<string, number>,
  query: StreamQuery,
): VxeGridProps<StreamRow> => ({
  border: STREAM_VERTICAL_BORDER ? 'full' : false,
  columns: streamGridColumns(widths),
  height: 'auto',
  pagerConfig: { pageSize: STREAM_PAGE_SIZE },
  proxyConfig: { ajax: { query }, showLoading: false },
  rowConfig: { height: STREAM_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
  tooltipConfig: { enterDelay: TOOLTIP_ENTER_DELAY },
});
