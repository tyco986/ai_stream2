import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';

type StreamOpAnimate =
  | 'animate-bounce'
  | 'animate-ping'
  | 'animate-pulse'
  | 'animate-spin';

type StreamOpLook = {
  animate: null | StreamOpAnimate;
  color: string;
  icon: string;
};

type StreamOpVisual = {
  active?: StreamOpLook;
  default: StreamOpLook;
  degrade?: StreamOpLook;
  loading?: StreamOpLook;
};

export const STREAM_PAGE_SIZE = 20;

export const STREAM_LIST_PATH = '/backend/streams';

export const STREAM_MAP_PATH = '/backend/streams/map';

export const STREAM_MAP_COLUMNS = 'name,url';

export const STREAM_PATH = '/backend/streams/{stream_id}';

export const STREAM_PROBE_PATH = '/backend/streams/{stream_id}/probe';

export const STREAM_BATCH_PATHS = {
  create: '/backend/streams/batch/create',
  mount: '/backend/streams/batch/mount',
  probe: '/backend/streams/batch/probe',
  record: '/backend/streams/batch/record',
  remove: '/backend/streams/batch/remove',
  unmount: '/backend/streams/batch/unmount',
  unrecord: '/backend/streams/batch/unrecord',
} as const;

export const STREAM_LIST_COLUMN_SPECS = {
  name: { min: 96, percent: 10 },
  url: { min: 180, percent: 24 },
  group: { min: 72, percent: 8 },
  width: { min: 64, percent: 6 },
  height: { min: 72, percent: 8 },
  fps: { min: 56, percent: 5 },
  status: { min: 80, percent: 8 },
  probedAt: { min: 160, percent: 17 },
  ops: { min: 176, percent: 14 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const STREAM_GRID_COLUMNS_ALIGN = {
  name: { align: 'left', headerAlign: 'center' },
  url: { align: 'left', headerAlign: 'center' },
  group: { align: 'center', headerAlign: 'center' },
  width: { align: 'center', headerAlign: 'center' },
  height: { align: 'center', headerAlign: 'center' },
  fps: { align: 'center', headerAlign: 'center' },
  status: { align: 'center', headerAlign: 'center' },
  probedAt: { align: 'center', headerAlign: 'center' },
  ops: { align: 'center', headerAlign: 'center' },
} as const;

export const STREAM_ROW_HEIGHT = 32;

export const STREAM_SELECTION_WIDTH = 40;

export const STREAM_VERTICAL_BORDER = true;

export const STREAM_TOOLBAR_ACTIONS = [
  { key: 'create', needsSelection: false },
  { key: 'remove', needsSelection: true },
  { key: 'probe', needsSelection: true },
  { key: 'record', needsSelection: true },
  { key: 'unrecord', needsSelection: true },
  { key: 'mount', needsSelection: true },
  { key: 'unmount', needsSelection: true },
] as const;

export const STREAM_OPS_VISUAL = {
  edit: {
    default: { animate: null, color: 'text-foreground', icon: 'lucide:square-pen' },
  },
  mount: {
    active: { animate: null, color: 'text-success', icon: 'fa6-solid:plug-circle-check' },
    default: { animate: null, color: 'text-foreground', icon: 'fa6-solid:plug' },
    degrade: { animate: null, color: 'text-warning', icon: 'fa6-solid:plug-circle-exclamation' },
  },
  probe: {
    default: { animate: null, color: 'text-foreground', icon: 'coolicons:search' },
    loading: { animate: 'animate-spin', color: 'text-primary', icon: 'lucide:loader-circle' },
  },
  record: {
    active: { animate: 'animate-pulse', color: 'text-success', icon: 'andrsrxn:record-filled' },
    default: { animate: null, color: 'text-foreground', icon: 'andrsrxn:record-filled' },
  },
  remove: {
    default: { animate: null, color: 'text-destructive', icon: 'boxicons:trash' },
  },
} as const satisfies Record<string, StreamOpVisual>;

export const STREAM_STATUS_CLASS = {
  offline: 'text-destructive',
  online: 'text-success',
} as const;

export const STREAM_OPS = [
  'mount',
  'record',
  'probe',
  'edit',
  'remove',
] as const satisfies ReadonlyArray<keyof typeof STREAM_OPS_VISUAL>;
