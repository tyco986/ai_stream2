import type { ColumnWidthSpec } from '#/utils/columnWidth/columnWidth';

type ModelOpAnimate =
  | 'animate-bounce'
  | 'animate-ping'
  | 'animate-pulse'
  | 'animate-spin';

type ModelOpLook = {
  animate: ModelOpAnimate | null;
  color: string;
  icon: string;
};

type ModelOpVisual = {
  active?: ModelOpLook;
  default: ModelOpLook;
  loading?: ModelOpLook;
};

export const MODEL_DISABLED_BUTTON_CLASS =
  'disabled:bg-muted! disabled:text-muted-foreground! disabled:opacity-100! disabled:shadow-none!';

export const MODEL_DISABLED_ICON_CLASS = 'disabled:text-muted-foreground! disabled:opacity-100!';

export const MODEL_PAGE_SIZE = 20;

export const MODEL_STATUS_INTERVAL = 2000;

export const MODEL_SEARCH_WIDTH = 208;

export const MODEL_LIST_PATH = '/backend/models';

export const MODEL_MAP_PATH = '/backend/models/map';

export const MODEL_MAP_COLUMNS = 'name';

export const MODEL_TYPES_PATH = '/backend/models/types';

export const MODEL_NODES_PATH = '/backend/nodes';

export const MODEL_PATH = '/backend/models/{model_id}';

export const MODEL_BUILD_PATH = '/backend/models/{model_id}/build';

export const MODEL_STATUS_PATH = '/backend/models/{model_id}/status';

export const MODEL_UPLOAD_PATH = '/backend/models/{model_id}/upload';

export const MODEL_UPLOAD_FIELD = 'input';

export const MODEL_BATCH_PATHS = {
  create: '/backend/models/batch/create',
  remove: '/backend/models/batch/remove',
} as const;

export const MODEL_UNAVAILABLE = 'unavailable';

export const MODEL_LABEL = {
  built: 'Built',
  building: 'Building',
  dynamic: 'Dynamic',
  not_built: 'Not Built',
  static: 'Static',
} as const;

export const MODEL_SELECTION_WIDTH = 40;

export const MODEL_ROW_HEIGHT = 32;

export const MODEL_VERTICAL_BORDER = true;

export const MODEL_LIST_COLUMN_SPECS = {
  name: { min: 96, percent: 14 },
  source: { min: 120, percent: 16 },
  type: { min: 108, percent: 12 },
  classes: { min: 72, percent: 8 },
  batchMode: { min: 96, percent: 10 },
  batchSize: { min: 88, percent: 8 },
  status: { min: 96, percent: 10 },
  builtAt: { min: 160, percent: 12 },
  ops: { min: 112, percent: 10 },
} as const satisfies Record<string, ColumnWidthSpec>;

export const MODEL_GRID_COLUMNS_ALIGN = {
  name: { align: 'left', headerAlign: 'center' },
  source: { align: 'left', headerAlign: 'center' },
  type: { align: 'center', headerAlign: 'center' },
  classes: { align: 'center', headerAlign: 'center' },
  batchMode: { align: 'center', headerAlign: 'center' },
  batchSize: { align: 'center', headerAlign: 'center' },
  status: { align: 'center', headerAlign: 'center' },
  builtAt: { align: 'center', headerAlign: 'center' },
  ops: { align: 'center', headerAlign: 'center' },
} as const;

export const MODEL_TOOLBAR_ACTIONS = [
  { key: 'create', needsSelection: false },
  { key: 'remove', needsSelection: true },
] as const;

export const MODEL_OPS_VISUAL = {
  build: {
    active: { animate: null, color: 'text-success', icon: 'lucide:hammer' },
    default: { animate: null, color: 'text-foreground', icon: 'lucide:hammer' },
    loading: { animate: 'animate-spin', color: 'text-primary', icon: 'lucide:loader-circle' },
  },
  remove: {
    default: { animate: null, color: 'text-destructive', icon: 'boxicons:trash' },
  },
  upload: {
    active: { animate: null, color: 'text-success', icon: 'lucide:upload' },
    default: { animate: null, color: 'text-foreground', icon: 'lucide:upload' },
    loading: { animate: 'animate-spin', color: 'text-primary', icon: 'lucide:loader-circle' },
  },
} as const satisfies Record<string, ModelOpVisual>;

export const MODEL_OPS = ['build', 'upload', 'remove'] as const satisfies ReadonlyArray<
  keyof typeof MODEL_OPS_VISUAL
>;

export const MODEL_CLASSES_MODAL_CLASS = 'w-[520px]';
