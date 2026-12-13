import type { VxeGridProps } from '#/adapter/vxe-table';

import type { LogGetData, LogRecord } from '#/api/log/log';

import { ref } from 'vue';

import { TOOLTIP_ENTER_DELAY } from '#/constants/global_const';
import {
  LOG_ERROR_FIELD,
  LOG_HTTP_COLUMNS_ALIGN,
  LOG_HTTP_COLUMN_SPECS,
  LOG_REDIS_COLUMNS_ALIGN,
  LOG_REDIS_COLUMN_SPECS,
  LOG_REDIS_PAGE,
  LOG_ROW_HEIGHT,
  LOG_TS_DISPLAY_LENGTH,
  LOG_VERTICAL_BORDER,
  LOG_WS_COLUMNS_ALIGN,
  LOG_WS_COLUMN_SPECS,
  LOG_WS_PAGE,
} from '#/constants/log_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

export type LogRow = LogRecord & { id: number };

export const logEnabled = ref(false);

export type LogDetailPayload = {
  field: string;
  title: string;
  value: unknown;
};

export type LogTreeNode = { id: string; name: string };

export const logPageLabel = (page: string) => {
  const label = page
    .split('_')
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(' ');
  return label;
};

export const logTreeNodes = (pages: string[]): LogTreeNode[] =>
  pages.map((page) => ({ id: page, name: logPageLabel(page) }));

export const logDateToday = () => {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  const date = `${now.getFullYear()}-${month}-${day}`;
  return date;
};

export const logDetailEmpty = (value: unknown) => {
  const dict = typeof value === 'object' && value !== null && !Array.isArray(value) ? value : null;
  const empty = value === undefined || value === null || value === '' || (dict !== null && Object.keys(dict).length === 0);
  return empty;
};

export const logTsDisplay = (value: unknown) => {
  const text = typeof value === 'string' ? value : '';
  const display = text.length >= LOG_TS_DISPLAY_LENGTH ? text.slice(0, LOG_TS_DISPLAY_LENGTH) : text;
  return display;
};

export const logRows = (data: LogGetData, page: string, date: string): LogRow[] => {
  const content = data[page]?.[date]?.content ?? [];
  const rows = content.map((item, index) => ({ ...item, id: index }));
  return rows;
};

export type LogLayout = 'http' | 'redis' | 'ws';

const LOG_LAYOUT_BY_PAGE: Record<string, LogLayout> = {
  [LOG_REDIS_PAGE]: 'redis',
  [LOG_WS_PAGE]: 'ws',
};

export const logLayout = (page: string): LogLayout => LOG_LAYOUT_BY_PAGE[page] ?? 'http';

export const logTotalDisplay = (row: LogRow) => {
  const connections = row.connections;
  const record =
    typeof connections === 'object' && connections !== null && !Array.isArray(connections)
      ? (connections as Record<string, unknown>)
      : null;
  const total = record && typeof record.total === 'number' ? record.total : '';
  return total;
};

export const logHttpColumnWidths = (containerWidth: number) =>
  columnWidths(LOG_HTTP_COLUMN_SPECS, containerWidth);

export const logRedisColumnWidths = (containerWidth: number) =>
  columnWidths(LOG_REDIS_COLUMN_SPECS, containerWidth);

export const logWsColumnWidths = (containerWidth: number) =>
  columnWidths(LOG_WS_COLUMN_SPECS, containerWidth);

const LOG_COLUMN_WIDTHS = {
  http: logHttpColumnWidths,
  redis: logRedisColumnWidths,
  ws: logWsColumnWidths,
};

export const logColumnWidths = (layout: LogLayout, containerWidth: number) =>
  LOG_COLUMN_WIDTHS[layout](containerWidth);

export const logHttpGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<LogRow>['columns'] => [
  { ...LOG_HTTP_COLUMNS_ALIGN.ts, field: 'ts', formatter: ({ cellValue }) => logTsDisplay(cellValue), minWidth: LOG_HTTP_COLUMN_SPECS.ts.min, title: $t('log.ts'), width: widths.ts },
  { ...LOG_HTTP_COLUMNS_ALIGN.code, field: 'code', minWidth: LOG_HTTP_COLUMN_SPECS.code.min, title: $t('log.code'), width: widths.code },
  { ...LOG_HTTP_COLUMNS_ALIGN.method, field: 'method', minWidth: LOG_HTTP_COLUMN_SPECS.method.min, title: $t('log.method'), width: widths.method },
  { ...LOG_HTTP_COLUMNS_ALIGN.url, field: 'url', minWidth: LOG_HTTP_COLUMN_SPECS.url.min, title: $t('log.url'), width: widths.url },
  { ...LOG_HTTP_COLUMNS_ALIGN.latency, field: 'latency', minWidth: LOG_HTTP_COLUMN_SPECS.latency.min, title: $t('log.latency'), width: widths.latency },
  { ...LOG_HTTP_COLUMNS_ALIGN.input, field: 'input', minWidth: LOG_HTTP_COLUMN_SPECS.input.min, slots: { default: 'detail' }, title: $t('log.input'), width: widths.input },
  { ...LOG_HTTP_COLUMNS_ALIGN.output, field: 'output', minWidth: LOG_HTTP_COLUMN_SPECS.output.min, slots: { default: 'detail' }, title: $t('log.output'), width: widths.output },
  { ...LOG_HTTP_COLUMNS_ALIGN.steps, field: 'steps', minWidth: LOG_HTTP_COLUMN_SPECS.steps.min, slots: { default: 'detail' }, title: $t('log.steps'), width: widths.steps },
  { ...LOG_HTTP_COLUMNS_ALIGN.header, field: 'header', minWidth: LOG_HTTP_COLUMN_SPECS.header.min, slots: { default: 'detail' }, title: $t('log.header'), width: widths.header },
  { ...LOG_HTTP_COLUMNS_ALIGN.error, field: LOG_ERROR_FIELD, minWidth: LOG_HTTP_COLUMN_SPECS.error.min, slots: { default: 'detail' }, title: $t('log.error'), width: widths.error },
];

export const logRedisGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<LogRow>['columns'] => [
  { ...LOG_REDIS_COLUMNS_ALIGN.ts, field: 'ts', formatter: ({ cellValue }) => logTsDisplay(cellValue), minWidth: LOG_REDIS_COLUMN_SPECS.ts.min, title: $t('log.ts'), width: widths.ts },
  { ...LOG_REDIS_COLUMNS_ALIGN.topic, field: 'topic', minWidth: LOG_REDIS_COLUMN_SPECS.topic.min, title: $t('log.topic'), width: widths.topic },
  { ...LOG_REDIS_COLUMNS_ALIGN.payload, field: 'payload', minWidth: LOG_REDIS_COLUMN_SPECS.payload.min, slots: { default: 'detail' }, title: $t('log.payload'), width: widths.payload },
];

export const logWsGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<LogRow>['columns'] => [
  { ...LOG_WS_COLUMNS_ALIGN.ts, field: 'ts', formatter: ({ cellValue }) => logTsDisplay(cellValue), minWidth: LOG_WS_COLUMN_SPECS.ts.min, title: $t('log.ts'), width: widths.ts },
  { ...LOG_WS_COLUMNS_ALIGN.event, field: 'event', minWidth: LOG_WS_COLUMN_SPECS.event.min, title: $t('log.event'), width: widths.event },
  { ...LOG_WS_COLUMNS_ALIGN.url, field: 'url', minWidth: LOG_WS_COLUMN_SPECS.url.min, title: $t('log.url'), width: widths.url },
  { ...LOG_WS_COLUMNS_ALIGN.total, field: 'total', formatter: ({ row }) => logTotalDisplay(row), minWidth: LOG_WS_COLUMN_SPECS.total.min, title: $t('log.total'), width: widths.total },
  { ...LOG_WS_COLUMNS_ALIGN.out_bytes, field: 'out_bytes', minWidth: LOG_WS_COLUMN_SPECS.out_bytes.min, title: $t('log.out_bytes'), width: widths.out_bytes },
  { ...LOG_WS_COLUMNS_ALIGN.connections, field: 'connections', minWidth: LOG_WS_COLUMN_SPECS.connections.min, slots: { default: 'detail' }, title: $t('log.connections'), width: widths.connections },
  { ...LOG_WS_COLUMNS_ALIGN.output, field: 'output', minWidth: LOG_WS_COLUMN_SPECS.output.min, slots: { default: 'detail' }, title: $t('log.output'), width: widths.output },
  { ...LOG_WS_COLUMNS_ALIGN.header, field: 'header', minWidth: LOG_WS_COLUMN_SPECS.header.min, slots: { default: 'detail' }, title: $t('log.header'), width: widths.header },
  { ...LOG_WS_COLUMNS_ALIGN.error, field: LOG_ERROR_FIELD, minWidth: LOG_WS_COLUMN_SPECS.error.min, slots: { default: 'detail' }, title: $t('log.error'), width: widths.error },
];

const LOG_GRID_COLUMNS = {
  http: logHttpGridColumns,
  redis: logRedisGridColumns,
  ws: logWsGridColumns,
};

export const logGridColumns = (widths: Record<string, number>, layout: LogLayout) =>
  LOG_GRID_COLUMNS[layout](widths);

export const logGridOptions = (
  widths: Record<string, number>,
  layout: LogLayout,
): VxeGridProps<LogRow> => ({
  border: LOG_VERTICAL_BORDER ? 'full' : false,
  columns: logGridColumns(widths, layout),
  data: [],
  height: 'auto',
  pagerConfig: { enabled: false },
  rowConfig: { height: LOG_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
  tooltipConfig: { enterDelay: TOOLTIP_ENTER_DELAY, popupClassName: '!z-[3000]' },
});
