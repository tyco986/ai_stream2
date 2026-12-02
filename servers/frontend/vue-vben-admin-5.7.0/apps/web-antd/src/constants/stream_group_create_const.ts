import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const STREAM_GROUP_CREATE_SELECTION_WIDTH = 48;

export const STREAM_GROUP_CREATE_ROW_HEIGHT = 30;

export const STREAM_GROUP_CREATE_MODAL_WIDTH = {
  horizontal: { min: 700, percent: 60 },
  vertical: { min: 520, percent: 70 },
} as const satisfies ModalSize;

export const STREAM_GROUP_CREATE_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const STREAM_GROUP_CREATE_COLUMN_SPECS = {
  name: { min: 96, percent: 60 },
  group: { min: 72, percent: 40 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const STREAM_GROUP_CREATE_GRID_COLUMNS_ALIGN = {
  name: { align: 'left', headerAlign: 'center' },
  group: { align: 'center', headerAlign: 'center' },
} as const;
