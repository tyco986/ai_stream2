import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const STREAM_CREATE_SELECTION_WIDTH = 40;

export const STREAM_CREATE_ROW_HEIGHT = 32;

export const STREAM_CREATE_VERTICAL_BORDER = true;

export const STREAM_CREATE_PROBE_PATH = '/ffmpeg/rtsp/probe';

export const STREAM_CREATE_MODAL_WIDTH = {
  horizontal: { min: 960, percent: 80 },
  vertical: { min: 540, percent: 70 },
} as const satisfies ModalSize;

export const STREAM_CREATE_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const STREAM_CREATE_COLUMN_SPECS = {
  name: { min: 120, percent: 16 },
  url: { min: 200, percent: 28 },
  group: { min: 140, percent: 12 },
  width: { min: 64, percent: 8 },
  height: { min: 72, percent: 8 },
  fps: { min: 56, percent: 6 },
  status: { min: 80, percent: 8 },
  ops: { min: 96, percent: 14 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const STREAM_CREATE_GRID_COLUMNS_ALIGN = {
  name: { align: 'left', headerAlign: 'center' },
  url: { align: 'left', headerAlign: 'center' },
  group: { align: 'center', headerAlign: 'center' },
  width: { align: 'center', headerAlign: 'center' },
  height: { align: 'center', headerAlign: 'center' },
  fps: { align: 'center', headerAlign: 'center' },
  status: { align: 'center', headerAlign: 'center' },
  ops: { align: 'center', headerAlign: 'center' },
} as const;

export const STREAM_CREATE_TOOLBAR_ACTIONS = [
  { key: 'probe', needsSelection: true },
  { key: 'remove', needsSelection: true },
] as const;

export const STREAM_CREATE_OPS = ['probe', 'remove'] as const;
