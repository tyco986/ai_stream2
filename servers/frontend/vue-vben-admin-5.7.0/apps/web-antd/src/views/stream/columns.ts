import type { VxeGridProps } from '#/adapter/vxe-table';

import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import { STREAM_LIST_COLUMN_SPECS, STREAM_ROW_HEIGHT, STREAM_SELECTION_WIDTH } from './constants';

export interface StreamRow {
  fps: null | number;
  group_name: null | string;
  height: null | number;
  id: string;
  name: string;
  probed_at: null | string;
  status: 'offline' | 'online';
  url: string;
  width: null | number;
}

export const streamColumnWidths = (containerWidth: number) =>
  columnWidths(STREAM_LIST_COLUMN_SPECS, Math.max(0, containerWidth - STREAM_SELECTION_WIDTH));

export const streamGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<StreamRow>['columns'] => [
  { align: 'center', minWidth: STREAM_SELECTION_WIDTH, type: 'checkbox', width: STREAM_SELECTION_WIDTH },
  { align: 'left', field: 'name', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.name.min, title: $t('stream.name'), width: widths.name },
  { align: 'left', field: 'url', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.url.min, title: $t('stream.url'), width: widths.url },
  { align: 'center', field: 'group_name', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.group.min, title: $t('stream.group'), width: widths.group },
  { align: 'center', field: 'width', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.width.min, title: $t('stream.width'), width: widths.width },
  { align: 'center', field: 'height', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.height.min, title: $t('stream.height'), width: widths.height },
  { align: 'center', field: 'fps', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.fps.min, title: $t('stream.fps'), width: widths.fps },
  { align: 'center', field: 'status', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.status.min, slots: { default: 'status' }, title: $t('stream.status'), width: widths.status },
  { align: 'center', field: 'probed_at', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.probedAt.min, slots: { default: 'probedAt' }, title: $t('stream.probedAt'), width: widths.probedAt },
  { align: 'center', headerAlign: 'center', minWidth: STREAM_LIST_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('stream.ops'), width: widths.ops },
];

export const streamGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<StreamRow> => ({
  columns: streamGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: {},
  proxyConfig: { autoLoad: false, enabled: false },
  rowConfig: { height: STREAM_ROW_HEIGHT },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
});
