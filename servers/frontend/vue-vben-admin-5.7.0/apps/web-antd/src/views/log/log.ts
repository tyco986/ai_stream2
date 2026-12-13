import type { VxeGridProps } from '#/adapter/vxe-table';

import type { LogGetData, LogRecord } from '#/api/log/log';

import { ref } from 'vue';

import { TOOLTIP_ENTER_DELAY } from '#/constants/global_const';
import {
  LOG_HTTP_COLUMNS_ALIGN,
  LOG_HTTP_COLUMN_SPECS,
  LOG_REDIS_COLUMNS_ALIGN,
  LOG_REDIS_COLUMN_SPECS,
  LOG_ROW_HEIGHT,
  LOG_TS_DISPLAY_LENGTH,
  LOG_VERTICAL_BORDER,
} from '#/constants/log_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

export type LogRow = LogRecord & { id: number };

export const logEnabled = ref(false);

export type LogDetailPayload = {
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
  const objectEmpty = typeof value === 'object' && value !== null && Object.keys(value).length === 0;
  const empty = value == null || value === '' || objectEmpty;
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

export const logHttpColumnWidths = (containerWidth: number) =>
  columnWidths(LOG_HTTP_COLUMN_SPECS, containerWidth);

export const logRedisColumnWidths = (containerWidth: number) =>
  columnWidths(LOG_REDIS_COLUMN_SPECS, containerWidth);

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
  { ...LOG_HTTP_COLUMNS_ALIGN.error, field: 'error', minWidth: LOG_HTTP_COLUMN_SPECS.error.min, slots: { default: 'detail' }, title: $t('log.error'), width: widths.error },
];

export const logRedisGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<LogRow>['columns'] => [
  { ...LOG_REDIS_COLUMNS_ALIGN.ts, field: 'ts', formatter: ({ cellValue }) => logTsDisplay(cellValue), minWidth: LOG_REDIS_COLUMN_SPECS.ts.min, title: $t('log.ts'), width: widths.ts },
  { ...LOG_REDIS_COLUMNS_ALIGN.topic, field: 'topic', minWidth: LOG_REDIS_COLUMN_SPECS.topic.min, title: $t('log.topic'), width: widths.topic },
  { ...LOG_REDIS_COLUMNS_ALIGN.payload, field: 'payload', minWidth: LOG_REDIS_COLUMN_SPECS.payload.min, slots: { default: 'detail' }, title: $t('log.payload'), width: widths.payload },
];

export const logGridColumns = (widths: Record<string, number>, redis: boolean) =>
  redis ? logRedisGridColumns(widths) : logHttpGridColumns(widths);

export const logGridOptions = (
  widths: Record<string, number>,
  redis: boolean,
): VxeGridProps<LogRow> => ({
  border: LOG_VERTICAL_BORDER ? 'full' : false,
  columns: logGridColumns(widths, redis),
  data: [],
  height: 'auto',
  pagerConfig: { enabled: false },
  rowConfig: { height: LOG_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
  tooltipConfig: { enterDelay: TOOLTIP_ENTER_DELAY, popupClassName: '!z-[3000]' },
});
