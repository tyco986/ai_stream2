import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';
import type { ModalPlacement } from '#/utils/modalPlacement/constants';
import type { ModalSize } from '#/utils/modalPlacement/modalSize';

export const MEDIA_REMOVE_FOLDER_PREFIX = 'media-remove-folder';

export const MEDIA_REMOVE_FOLDER_ROW_HEIGHT = 32;

export const MEDIA_REMOVE_FOLDER_SELECTION_WIDTH = 40;

export const MEDIA_REMOVE_FOLDER_VERTICAL_BORDER = true;

export const MEDIA_REMOVE_FOLDER_MODAL_SIZE = {
  horizontal: { min: 760, percent: 60 },
  vertical: { min: 520, percent: 70 },
} as const satisfies ModalSize;

export const MEDIA_REMOVE_FOLDER_MODAL_PLACEMENT = {
  horizontal: { align: 'center', offset: 0 },
  vertical: { align: 'center', offset: 0 },
} as const satisfies ModalPlacement;

export const MEDIA_REMOVE_FOLDER_COLUMN_SPECS = {
  folder: { min: 120, percent: 40 },
  fileCount: { min: 88, percent: 18 },
  size: { min: 72, percent: 16 },
  updatedAt: { min: 148, percent: 26 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const MEDIA_REMOVE_FOLDER_GRID_COLUMNS_ALIGN = {
  fileCount: { align: 'center', headerAlign: 'center' },
  folder: { align: 'left', headerAlign: 'center' },
  size: { align: 'center', headerAlign: 'center' },
  updatedAt: { align: 'center', headerAlign: 'center' },
} as const;

export const MEDIA_FOLDER_MODES = ['download', 'remove'] as const;

export type MediaFolderMode = (typeof MEDIA_FOLDER_MODES)[number];

export const MEDIA_FOLDER_CONFIRM_KEYS = {
  download: 'media.downloadFolders',
  remove: 'media.removeFolders',
} as const;

export const MEDIA_FOLDER_TITLE_KEYS = {
  download: 'media.downloadFolder',
  remove: 'media.removeFolder',
} as const;
