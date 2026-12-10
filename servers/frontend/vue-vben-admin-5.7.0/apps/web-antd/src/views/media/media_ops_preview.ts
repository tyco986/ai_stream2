import type { MediaRow } from './media';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { TOOLTIP_ENTER_DELAY } from '#/constants/global_const';
import {
  MEDIA_OPS_PREVIEW_COLUMN_SPECS,
  MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN,
  MEDIA_OPS_PREVIEW_GRID_HEIGHT,
  MEDIA_OPS_PREVIEW_ROW_HEIGHT,
} from '#/constants/media_ops_preview_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

export interface MediaPreviewPayload {
  index: number;
  rows: MediaRow[];
}

export const mediaPreviewColumnWidths = (containerWidth: number) =>
  columnWidths(MEDIA_OPS_PREVIEW_COLUMN_SPECS, Math.max(0, containerWidth));

export const mediaPreviewGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<MediaRow>['columns'] => [
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.name, field: 'name', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.name.min, title: $t('media.name'), width: widths.name },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.type, field: 'type', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.type.min, title: $t('media.type'), width: widths.type },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.width, field: 'width', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.width.min, title: $t('media.width'), width: widths.width },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.height, field: 'height', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.height.min, title: $t('media.height'), width: widths.height },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.fps, field: 'fps', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.fps.min, title: $t('media.fps'), width: widths.fps },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.duration, field: 'duration', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.duration.min, title: $t('media.duration'), width: widths.duration },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.size, field: 'size', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.size.min, title: $t('media.size'), width: widths.size },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.updatedAt, field: 'updated_at', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.updatedAt.min, slots: { default: 'updatedAt' }, title: $t('media.updatedAt'), width: widths.updatedAt },
  { ...MEDIA_OPS_PREVIEW_GRID_COLUMNS_ALIGN.folder, field: 'folder', minWidth: MEDIA_OPS_PREVIEW_COLUMN_SPECS.folder.min, slots: { default: 'folder' }, title: $t('media.folder'), width: widths.folder },
];

export const mediaPreviewGridOptions = (widths: Record<string, number>): VxeGridProps<MediaRow> => ({
  border: 'full',
  columns: mediaPreviewGridColumns(widths),
  data: [],
  height: MEDIA_OPS_PREVIEW_GRID_HEIGHT,
  pagerConfig: { enabled: false },
  rowConfig: { height: MEDIA_OPS_PREVIEW_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
  tooltipConfig: { enterDelay: TOOLTIP_ENTER_DELAY },
});
