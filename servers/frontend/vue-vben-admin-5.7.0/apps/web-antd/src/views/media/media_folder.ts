import type { MediaFolderRow } from './media';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { TOOLTIP_ENTER_DELAY } from '#/constants/global_const';
import {
  MEDIA_REMOVE_FOLDER_COLUMN_SPECS,
  MEDIA_REMOVE_FOLDER_GRID_COLUMNS_ALIGN,
  MEDIA_REMOVE_FOLDER_ROW_HEIGHT,
  MEDIA_REMOVE_FOLDER_SELECTION_WIDTH,
  MEDIA_REMOVE_FOLDER_VERTICAL_BORDER,
  type MediaFolderMode,
} from '#/constants/media_remove_folder_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

export interface MediaFolderPayload {
  mode: MediaFolderMode;
  rows: MediaFolderRow[];
}

export const mediaFolderColumnWidths = (containerWidth: number) =>
  columnWidths(
    MEDIA_REMOVE_FOLDER_COLUMN_SPECS,
    Math.max(0, containerWidth - MEDIA_REMOVE_FOLDER_SELECTION_WIDTH),
  );

export const mediaFolderGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<MediaFolderRow>['columns'] => [
  {
    align: 'center',
    minWidth: MEDIA_REMOVE_FOLDER_SELECTION_WIDTH,
    type: 'checkbox',
    width: MEDIA_REMOVE_FOLDER_SELECTION_WIDTH,
  },
  {
    ...MEDIA_REMOVE_FOLDER_GRID_COLUMNS_ALIGN.folder,
    field: 'name',
    minWidth: MEDIA_REMOVE_FOLDER_COLUMN_SPECS.folder.min,
    title: $t('media.folder'),
    width: widths.folder,
  },
  {
    ...MEDIA_REMOVE_FOLDER_GRID_COLUMNS_ALIGN.fileCount,
    field: 'file_count',
    minWidth: MEDIA_REMOVE_FOLDER_COLUMN_SPECS.fileCount.min,
    title: $t('media.fileCount'),
    width: widths.fileCount,
  },
  {
    ...MEDIA_REMOVE_FOLDER_GRID_COLUMNS_ALIGN.size,
    field: 'size',
    minWidth: MEDIA_REMOVE_FOLDER_COLUMN_SPECS.size.min,
    title: $t('media.size'),
    width: widths.size,
  },
  {
    ...MEDIA_REMOVE_FOLDER_GRID_COLUMNS_ALIGN.updatedAt,
    field: 'updated_at',
    minWidth: MEDIA_REMOVE_FOLDER_COLUMN_SPECS.updatedAt.min,
    slots: { default: 'updatedAt' },
    title: $t('media.updatedAt'),
    width: widths.updatedAt,
  },
];

export const mediaFolderGridOptions = (widths: Record<string, number>): VxeGridProps<MediaFolderRow> => ({
  border: MEDIA_REMOVE_FOLDER_VERTICAL_BORDER ? 'full' : false,
  columns: mediaFolderGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: { enabled: false },
  rowConfig: { height: MEDIA_REMOVE_FOLDER_ROW_HEIGHT, keyField: 'path' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
  tooltipConfig: { enterDelay: TOOLTIP_ENTER_DELAY },
});
