import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const PREVIEW_SAVE_PREFIX = 'preview-save';

export const PREVIEW_SAVE_MODAL_SIZE = {
  horizontal: { min: 420, percent: 28 },
  vertical: { min: 220, percent: 32 },
} as const satisfies ModalSize;

export const PREVIEW_SAVE_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;
