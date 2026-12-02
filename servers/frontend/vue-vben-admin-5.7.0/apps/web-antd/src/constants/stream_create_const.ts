import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const STREAM_CREATE_SELECTION_WIDTH = 48;

export const STREAM_CREATE_ROW_HEIGHT = 48;

export const STREAM_CREATE_MODAL_WIDTH = {
  horizontal: { min: 640, percent: 70 },
  vertical: { min: 480, percent: 70 },
} as const satisfies ModalSize;

export const STREAM_CREATE_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const STREAM_CREATE_COLUMN_SPECS = {
  name: { min: 120, percent: 28 },
  url: { min: 200, percent: 44 },
  group: { min: 140, percent: 20 },
  ops: { min: 56, percent: 8 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const STREAM_CREATE_GRID_COLUMNS_ALIGN = {
  name: { align: 'left', headerAlign: 'center' },
  url: { align: 'left', headerAlign: 'center' },
  group: { align: 'center', headerAlign: 'center' },
  ops: { align: 'center', headerAlign: 'center' },
} as const;
