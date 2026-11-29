import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';

export const EVENT_SELECTION_WIDTH = 48;

export const EVENT_LIST_COLUMN_SPECS = {
  occurredAt: { min: 160, percent: 17 },
  eventCode: { min: 80, percent: 10 },
  eventLabel: { min: 96, percent: 15 },
  pipeline: { min: 96, percent: 17 },
  source: { min: 96, percent: 16 },
  annotations: { min: 72, percent: 14 },
  ops: { min: 140, percent: 11 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const EVENT_ROW_HEIGHT = 40;

export const EVENT_TOOLBAR_ACTIONS = [
  { key: 'remove', needsSelection: true },
  { key: 'read', needsSelection: true },
  { key: 'unread', needsSelection: true },
] as const;
