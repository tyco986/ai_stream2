import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';

export const PIPELINE_SELECTION_WIDTH = 48;

export const PIPELINE_LIST_COLUMN_SPECS = {
  name: { min: 96, percent: 12 },
  type: { min: 72, percent: 8 },
  status: { min: 80, percent: 8 },
  gie: { min: 96, percent: 12 },
  startTime: { min: 160, percent: 17 },
  endTime: { min: 160, percent: 17 },
  duration: { min: 72, percent: 10 },
  ops: { min: 180, percent: 16 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const PIPELINE_ROW_HEIGHT = 40;

export const PIPELINE_TOOLBAR_ACTIONS = [
  { key: 'create', needsSelection: false },
  { key: 'remove', needsSelection: true },
  { key: 'gie', needsSelection: false },
  { key: 'analyzer', needsSelection: false },
] as const;
