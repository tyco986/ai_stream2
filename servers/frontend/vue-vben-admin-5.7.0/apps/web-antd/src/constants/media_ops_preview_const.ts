import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const MEDIA_OPS_PREVIEW_PREFIX = 'media-ops-preview';

export const MEDIA_OPS_PREVIEW_ROW_HEIGHT = 32;

export const MEDIA_OPS_PREVIEW_HEADER_HEIGHT = 40;

export const MEDIA_OPS_PREVIEW_GRID_HEIGHT =
  MEDIA_OPS_PREVIEW_HEADER_HEIGHT + MEDIA_OPS_PREVIEW_ROW_HEIGHT;

export const MEDIA_OPS_PREVIEW_NAV_ICONS = {
  next: 'lucide:chevron-right',
  previous: 'lucide:chevron-left',
} as const;

export const MEDIA_OPS_PREVIEW_MODAL_SIZE = {
  horizontal: { min: 800, percent: 50 },
  vertical: { min: 524, percent: 70 },
} as const satisfies ModalSize;

export const MEDIA_OPS_PREVIEW_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const MEDIA_OPS_PREVIEW_COLUMN_SPECS = {
  name: { min: 80, percent: 14 },
  type: { min: 64, percent: 10 },
  width: { min: 56, percent: 10 },
  height: { min: 56, percent: 10 },
  fps: { min: 48, percent: 8 },
  size: { min: 56, percent: 10 },
  duration: { min: 80, percent: 12 },
  updatedAt: { min: 148, percent: 16 },
  folder: { min: 96, percent: 10 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN = {
  duration: { align: 'center', headerAlign: 'center' },
  folder: { align: 'left', headerAlign: 'center' },
  fps: { align: 'center', headerAlign: 'center' },
  height: { align: 'center', headerAlign: 'center' },
  name: { align: 'left', headerAlign: 'center' },
  size: { align: 'center', headerAlign: 'center' },
  type: { align: 'center', headerAlign: 'center' },
  updatedAt: { align: 'center', headerAlign: 'center' },
  width: { align: 'center', headerAlign: 'center' },
} as const;
