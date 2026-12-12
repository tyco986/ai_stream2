export const PREVIEW_SLOT_COUNT = 16;

export const PREVIEW_SLOT_KEYS = [
  '1', '2', '3', '4', '5', '6', '7', '8',
  '9', '10', '11', '12', '13', '14', '15', '16',
] as const;

export const PREVIEW_LAYOUTS = ['1x1', '2x2', '3x3', '4x4'] as const;

export const PREVIEW_LAYOUT_DEFAULT = '2x2';

export const PREVIEW_HLS_PATH = '/hls/{name}/index.m3u8';

export const PREVIEW_FIRST_FRAME_MS = 10_000;

export const PREVIEW_SLOT_SURFACE_CLASS = 'bg-muted';

export const PREVIEW_SLOT_INDEX_CLASS = 'text-6xl text-muted-foreground';

export const PREVIEW_SLOT_SELECTED_CLASS = 'ring-2 ring-primary';

export const PREVIEW_SLOT_BAR_CLASS = 'bg-background/70';

export const PREVIEW_REFRESH_ICON_CLASS = 'text-destructive';

export const PREVIEW_DISABLED_ICON_CLASS = 'disabled:text-muted-foreground! disabled:opacity-100!';

export const PREVIEW_LAYOUT_SELECT_CLASS = 'w-24 shrink-0';

export const PREVIEW_PRESET_SELECT_CLASS = 'w-32 shrink-0';

export const PREVIEW_DIRTY_MARK = '*';

export const PREVIEW_STAGE_WRAP_CLASS = 'ml-3 h-full min-h-0';

export const PREVIEW_STAGE_CLASS = 'flex h-full min-h-0 flex-col overflow-hidden rounded-md border bg-card';

export const PREVIEW_TOOLBAR_CLASS = 'flex items-center gap-2 border-b px-3 py-2';

export const PREVIEW_TOOLBAR_ACTIONS_CLASS = 'flex items-center';

export const PREVIEW_GRID_CLASS = 'grid min-h-0 flex-1 gap-1 bg-card p-2';

export const PREVIEW_TOOLBAR_ACTIONS = [
  { key: 'save', icon: 'lucide:save' },
  { key: 'saveAs', icon: 'lucide:save-all' },
  { key: 'clean', icon: 'lucide:eraser' },
  { key: 'fullscreen', icon: 'lucide:maximize' },
] as const;

export const PREVIEW_SLOT_ACTIONS = [
  { icon: 'lucide:pause', key: 'pause', needsPlaying: true },
  { icon: 'lucide:play', key: 'play', needsPlaying: true },
  { icon: 'lucide:maximize', key: 'fullscreen', needsPlaying: true },
  { icon: 'lucide:minimize', key: 'exit', needsPlaying: true },
  { icon: 'lucide:x', key: 'unattach', needsPlaying: false },
] as const;

export const PREVIEW_REFRESH_ICON = 'lucide:refresh-cw';
