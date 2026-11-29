import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';

export const MODEL_SELECTION_WIDTH = 48;

export const MODEL_LIST_COLUMN_SPECS = {
  name: { min: 96, percent: 12 },
  source: { min: 120, percent: 18 },
  type: { min: 72, percent: 10 },
  batchSize: { min: 72, percent: 6 },
  batchMode: { min: 80, percent: 8 },
  precision: { min: 64, percent: 6 },
  classes: { min: 56, percent: 6 },
  status: { min: 80, percent: 8 },
  builtAt: { min: 160, percent: 14 },
  ops: { min: 160, percent: 12 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const MODEL_ROW_HEIGHT = 40;

export const MODEL_TOOLBAR_ACTIONS = [
  { key: 'create', needsSelection: false },
  { key: 'remove', needsSelection: true },
] as const;
