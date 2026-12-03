import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';

type MediaOpAnimate =
  | 'animate-bounce'
  | 'animate-ping'
  | 'animate-pulse'
  | 'animate-spin';

type MediaOpLook = {
  animate: MediaOpAnimate | null;
  color: string;
  icon: string;
};

type MediaOpVisual = {
  active?: MediaOpLook;
  default: MediaOpLook;
  degrade?: MediaOpLook;
  loading?: MediaOpLook;
};

export const MEDIA_PAGE_SIZE = 20;

export const MEDIA_DATE_FORMAT = 'YYYY-MM-DD';

export const MEDIA_DATE_WIDTH = 160;

export const MEDIA_FOLDER_WIDTH = 180;

export const MEDIA_UPLOAD_ACCEPT = '.jpg,.jpeg,.png,.mp4';

export const MEDIA_TABS = ['pipeline', 'recording', 'upload'] as const;

export type MediaTab = (typeof MEDIA_TABS)[number];

export const MEDIA_DEFAULT_TAB: MediaTab = 'recording';

export const MEDIA_PUBLISH_MARKER = '/media/';

export const MEDIA_ZIP_NAME = 'media.zip';

export const MEDIA_VIDEO_TYPE = 'video';

export const MEDIA_FILE_PATHS = {
  pipeline: '/backend/media/pipeline/file',
  recording: '/backend/media/recording/file',
  upload: '/backend/media/upload/file',
} as const;

export const MEDIA_FOLDER_PATHS = {
  pipeline: '/backend/media/pipeline/folder',
  recording: '/backend/media/recording/folder',
  upload: '/backend/media/upload/folder',
} as const;

export const MEDIA_PUBLISH_PATH = '/backend/media/publish';

export const MEDIA_PUBLISH_ITEM_PATH = '/backend/media/{media_id}/publish';

export const MEDIA_CONTENT_PATH = '/backend/media/{media_id}/content';

export const MEDIA_DOWNLOAD_PATH = '/backend/media/{media_id}/download';

export const MEDIA_BATCH_PATHS = {
  download: '/backend/media/batch/download',
  downloadFolder: '/backend/media/batch/download/folder',
  remove: '/backend/media/batch/remove',
  removeFolder: '/backend/media/batch/remove/folder',
  upload: '/backend/media/batch/upload',
} as const;

export const MEDIA_LIST_COLUMN_SPECS = {
  name: { min: 80, percent: 16 },
  width: { min: 56, percent: 8 },
  height: { min: 56, percent: 8 },
  fps: { min: 48, percent: 7 },
  duration: { min: 80, percent: 10 },
  size: { min: 56, percent: 8 },
  updatedAt: { min: 148, percent: 21 },
  ops: { min: 168, percent: 22 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const MEDIA_GRID_COLUMNS_ALIGN = {
  duration: { align: 'center', headerAlign: 'center' },
  fps: { align: 'center', headerAlign: 'center' },
  height: { align: 'center', headerAlign: 'center' },
  name: { align: 'left', headerAlign: 'center' },
  ops: { align: 'center', headerAlign: 'center' },
  size: { align: 'center', headerAlign: 'center' },
  updatedAt: { align: 'center', headerAlign: 'center' },
  width: { align: 'center', headerAlign: 'center' },
} as const;

export const MEDIA_ROW_HEIGHT = 32;

export const MEDIA_SELECTION_WIDTH = 40;

export const MEDIA_VERTICAL_BORDER = true;

export const MEDIA_TOOLBAR_ACTIONS = [
  { key: 'upload', needsSelection: false },
  { key: 'remove', needsSelection: true },
  { key: 'download', needsSelection: true },
  { key: 'removeFolder', needsSelection: false },
  { key: 'downloadFolder', needsSelection: false },
] as const;

export const MEDIA_OPS_VISUAL = {
  download: {
    default: { animate: null, color: 'text-foreground', icon: 'lucide:download' },
  },
  preview: {
    default: { animate: null, color: 'text-foreground', icon: 'lucide:eye' },
  },
  publish: {
    active: { animate: 'animate-pulse', color: 'text-success', icon: 'lucide:radio' },
    default: { animate: null, color: 'text-foreground', icon: 'lucide:radio' },
  },
  remove: {
    default: { animate: null, color: 'text-destructive', icon: 'boxicons:trash' },
  },
} as const satisfies Record<string, MediaOpVisual>;

export const MEDIA_OPS = [
  'publish',
  'preview',
  'download',
  'remove',
] as const satisfies ReadonlyArray<keyof typeof MEDIA_OPS_VISUAL>;
