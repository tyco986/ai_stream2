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
  name: { min: 80, percent: 22 },
  width: { min: 56, percent: 10 },
  height: { min: 56, percent: 10 },
  fps: { min: 48, percent: 8 },
  duration: { min: 80, percent: 12 },
  size: { min: 56, percent: 10 },
  updatedAt: { min: 148, percent: 28 },
} as const satisfies Record<string, ColumnWidthSpec>;
