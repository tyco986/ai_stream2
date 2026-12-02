import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSizeWithFixedHeight } from '#/utils/modalPlacement/modalSize';

export const STREAM_OPS_EDIT_ROW_HEIGHT = 32;

export const STREAM_OPS_EDIT_VERTICAL_BORDER = true;

const STREAM_OPS_EDIT_MODAL_CHROME = 166;

export const STREAM_OPS_EDIT_MODAL_WIDTH = {
  horizontal: { min: 640, percent: 70 },
  vertical: STREAM_OPS_EDIT_MODAL_CHROME + STREAM_OPS_EDIT_ROW_HEIGHT,
} as const satisfies ModalSizeWithFixedHeight;

export const STREAM_OPS_EDIT_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const STREAM_OPS_EDIT_COLUMN_SPECS = {
  name: { min: 120, percent: 30 },
  url: { min: 200, percent: 48 },
  group: { min: 140, percent: 22 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const STREAM_OPS_EDIT_GRID_COLUMNS_ALIGN = {
  name: { align: 'left', headerAlign: 'center' },
  url: { align: 'left', headerAlign: 'center' },
  group: { align: 'center', headerAlign: 'center' },
} as const;
