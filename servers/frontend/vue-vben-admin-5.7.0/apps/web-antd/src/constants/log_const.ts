import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const LOG_LIST_PATH = '/backend/logs';

export const LOG_ENABLE_PATH = '/backend/logs/enable';

export const LOG_DISABLE_PATH = '/backend/logs/disable';

export const LOG_STATUS_PATH = '/backend/logs/status';

export const LOG_LOGGERS_PATH = '/backend/logs/loggers';

export const LOG_REDIS_PAGE = 'redis';

export const LOG_WS_PAGE = 'ws';

export const LOG_DATE_FORMAT = 'YYYY-MM-DD';

export const LOG_TS_DISPLAY_LENGTH = 19;

export const LOG_TREE_WIDTH = 168;

export const LOG_DATE_WIDTH = 160;

export const LOG_ROW_HEIGHT = 32;

export const LOG_VERTICAL_BORDER = true;

export const LOG_POPUP_Z_INDEX = 3000;

export const LOG_MODAL_PREFIX = 'log';

export const LOG_DETAIL_MODAL_PREFIX = 'log-detail';

export const LOG_ENTRY_ICON = 'lucide:scroll-text';

export const LOG_ENTRY_ENABLED_CLASS = 'text-success';

export const LOG_ERROR_FIELD = 'error';

export const LOG_DETAIL_ICON = 'lucide:file-json';

export const LOG_DETAIL_EMPTY_CLASS = 'text-muted-foreground';

export const LOG_ENABLE_CLASS = '!bg-success !text-white hover:!bg-success/90';

export const LOG_SWITCH_DISABLED_CLASS =
  'disabled:!bg-muted disabled:!text-muted-foreground disabled:!opacity-100 disabled:!shadow-none';

export const LOG_MODAL_WIDTH = {
  horizontal: { min: 960, percent: 80 },
  vertical: { min: 560, percent: 80 },
} as const satisfies ModalSize;

export const LOG_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const LOG_DETAIL_MODAL_WIDTH = {
  horizontal: { min: 480, percent: 50 },
  vertical: { min: 360, percent: 60 },
} as const satisfies ModalSize;

export const LOG_DETAIL_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const LOG_HTTP_COLUMN_SPECS = {
  ts: { min: 160, percent: 12 },
  code: { min: 64, percent: 8 },
  method: { min: 72, percent: 8 },
  url: { min: 180, percent: 24 },
  latency: { min: 108, percent: 8 },
  input: { min: 56, percent: 8 },
  output: { min: 56, percent: 8 },
  steps: { min: 56, percent: 8 },
  header: { min: 56, percent: 8 },
  error: { min: 56, percent: 8 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const LOG_HTTP_COLUMNS_ALIGN = {
  ts: { align: 'center', headerAlign: 'center' },
  code: { align: 'center', headerAlign: 'center' },
  method: { align: 'center', headerAlign: 'center' },
  url: { align: 'left', headerAlign: 'center' },
  latency: { align: 'center', headerAlign: 'center' },
  input: { align: 'center', headerAlign: 'center' },
  output: { align: 'center', headerAlign: 'center' },
  steps: { align: 'center', headerAlign: 'center' },
  header: { align: 'center', headerAlign: 'center' },
  error: { align: 'center', headerAlign: 'center' },
} as const;

export const LOG_REDIS_COLUMN_SPECS = {
  ts: { min: 160, percent: 28 },
  topic: { min: 160, percent: 52 },
  payload: { min: 72, percent: 20 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const LOG_REDIS_COLUMNS_ALIGN = {
  ts: { align: 'center', headerAlign: 'center' },
  topic: { align: 'left', headerAlign: 'center' },
  payload: { align: 'center', headerAlign: 'center' },
} as const;

export const LOG_WS_COLUMN_SPECS = {
  ts: { min: 160, percent: 16 },
  event: { min: 72, percent: 8 },
  url: { min: 180, percent: 20 },
  total: { min: 64, percent: 8 },
  out_bytes: { min: 88, percent: 8 },
  connections: { min: 56, percent: 10 },
  output: { min: 56, percent: 10 },
  header: { min: 56, percent: 10 },
  error: { min: 56, percent: 10 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const LOG_WS_COLUMNS_ALIGN = {
  ts: { align: 'center', headerAlign: 'center' },
  event: { align: 'center', headerAlign: 'center' },
  url: { align: 'left', headerAlign: 'center' },
  total: { align: 'center', headerAlign: 'center' },
  out_bytes: { align: 'center', headerAlign: 'center' },
  connections: { align: 'center', headerAlign: 'center' },
  output: { align: 'center', headerAlign: 'center' },
  header: { align: 'center', headerAlign: 'center' },
  error: { align: 'center', headerAlign: 'center' },
} as const;

export const LOG_TOOLBAR_ACTIONS = [
  { key: 'enable' },
  { key: 'disable' },
  { key: 'remove' },
  { key: 'removeAll' },
  { key: 'refresh' },
] as const;
