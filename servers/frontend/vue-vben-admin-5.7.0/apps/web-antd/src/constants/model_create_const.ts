import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const MODEL_CREATE_SELECTION_WIDTH = 40;

export const MODEL_CREATE_ROW_HEIGHT = 32;

export const MODEL_CREATE_VERTICAL_BORDER = true;

export const MODEL_CREATE_SIZE = '640x640';

export const MODEL_CREATE_DEVICES = ['0'] as const;

export const MODEL_CREATE_DROPDOWN_Z_INDEX = 3000;

export const MODEL_CREATE_MODAL_WIDTH = {
  horizontal: { min: 1200, percent: 92 },
  vertical: { min: 540, percent: 70 },
} as const satisfies ModalSize;

export const MODEL_CREATE_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const MODEL_CREATE_COLUMN_SPECS = {
  name: { min: 96, percent: 8 },
  node: { min: 120, percent: 8 },
  type: { min: 120, percent: 8 },
  source: { min: 96, percent: 8 },
  batchSize: { min: 88, percent: 7 },
  batchMode: { min: 104, percent: 8 },
  size: { min: 96, percent: 8 },
  precision: { min: 88, percent: 7 },
  optLevel: { min: 80, percent: 6 },
  device: { min: 72, percent: 6 },
  maxDet: { min: 72, percent: 6 },
  conf: { min: 72, percent: 6 },
  iou: { min: 72, percent: 6 },
  ops: { min: 80, percent: 8 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const MODEL_CREATE_GRID_COLUMNS_ALIGN = {
  name: { align: 'left', headerAlign: 'center' },
  node: { align: 'center', headerAlign: 'center' },
  type: { align: 'center', headerAlign: 'center' },
  source: { align: 'left', headerAlign: 'center' },
  batchSize: { align: 'center', headerAlign: 'center' },
  batchMode: { align: 'center', headerAlign: 'center' },
  size: { align: 'center', headerAlign: 'center' },
  precision: { align: 'center', headerAlign: 'center' },
  optLevel: { align: 'center', headerAlign: 'center' },
  device: { align: 'center', headerAlign: 'center' },
  maxDet: { align: 'center', headerAlign: 'center' },
  conf: { align: 'center', headerAlign: 'center' },
  iou: { align: 'center', headerAlign: 'center' },
  ops: { align: 'center', headerAlign: 'center' },
} as const;

export const MODEL_CREATE_TOOLBAR_ACTIONS = [{ key: 'remove', needsSelection: true }] as const;

export const MODEL_CREATE_OPS = ['upload', 'remove'] as const;
