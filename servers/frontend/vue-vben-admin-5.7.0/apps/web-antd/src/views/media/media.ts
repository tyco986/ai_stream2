import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { MediaBatch, MediaFileResponse, MediaFolderMap, MediaRecord } from '#/api/media/media';

import { message } from 'ant-design-vue';

import { TOOLTIP_ENTER_DELAY } from '#/constants/global_const';
import {
  MEDIA_BLOB_TYPES,
  MEDIA_DATE_FORMAT,
  MEDIA_DATE_WIDTH,
  MEDIA_FOLDER_WIDTH,
  MEDIA_GRID_COLUMNS_ALIGN,
  MEDIA_LIST_COLUMN_SPECS,
  MEDIA_OPS_VISUAL,
  MEDIA_PAGE_SIZE,
  MEDIA_POPUP_Z_INDEX,
  MEDIA_PUBLISH_MARKER,
  MEDIA_ROW_HEIGHT,
  MEDIA_SELECTION_WIDTH,
  MEDIA_VERTICAL_BORDER,
  MEDIA_VIDEO_TYPE,
  type MediaTab,
} from '#/constants/media_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

export type MediaRow = MediaRecord;

export interface MediaFolderRow {
  file_count: number;
  name: string;
  path: string;
  size: number;
  updated_at: null | string;
  user_id: string;
}

type MediaQuery = (params: {
  page: { currentPage: number; pageSize: number };
}) => Promise<{ items: MediaRow[]; total: number }>;

type MediaOpKey = keyof typeof MEDIA_OPS_VISUAL;

type MediaOpState = 'active' | 'default' | 'loading';

export const mediaFolderName = (folder: string) => {
  const parts = folder.split('/').filter(Boolean);
  const name = parts[parts.length - 1] ?? folder;
  return name;
};

export const mediaFolderRows = (map: MediaFolderMap): MediaFolderRow[] =>
  Object.entries(map).map(([name, folder]) => ({
    file_count: folder.file_count,
    name,
    path: folder.path,
    size: folder.size,
    updated_at: folder.updated_at,
    user_id: folder.user_id ?? '',
  }));

export const mediaFolderValue = (tab: MediaTab, row: MediaFolderRow) =>
  tab === 'upload' ? row.user_id : row.path;

export const mediaFolderOptions = (tab: MediaTab, rows: MediaFolderRow[]) => [
  { label: $t('media.all'), value: '' },
  ...rows.map((row) => ({ label: row.name, value: mediaFolderValue(tab, row) })),
];

export const mediaPopupContainer = (node: HTMLElement) => node.parentElement ?? document.body;

export const mediaFilterSchema = (tab: MediaTab, rows: MediaFolderRow[]): VbenFormSchema[] => [
  {
    component: 'Select',
    componentProps: {
      allowClear: false,
      class: 'w-full',
      getPopupContainer: mediaPopupContainer,
      options: mediaFolderOptions(tab, rows),
      popupStyle: { zIndex: MEDIA_POPUP_Z_INDEX },
      style: { width: `${MEDIA_FOLDER_WIDTH}px` },
    },
    defaultValue: '',
    fieldName: 'folder',
  },
  {
    component: 'DatePicker',
    componentProps: {
      allowClear: true,
      format: MEDIA_DATE_FORMAT,
      getPopupContainer: mediaPopupContainer,
      placeholder: $t('media.date'),
      popupStyle: { zIndex: MEDIA_POPUP_Z_INDEX },
      style: { width: `${MEDIA_DATE_WIDTH}px` },
      valueFormat: MEDIA_DATE_FORMAT,
    },
    fieldName: 'date',
  },
];

export const mediaPublishName = (row: MediaRow) => {
  const path = `${row.folder}/${row.name}`;
  const index = path.indexOf(MEDIA_PUBLISH_MARKER);
  const name = index === -1 ? '' : path.slice(index + MEDIA_PUBLISH_MARKER.length);
  return name;
};

export const mediaBlobType = (type: string) =>
  type === MEDIA_VIDEO_TYPE ? MEDIA_BLOB_TYPES.video : MEDIA_BLOB_TYPES.image;

export const mediaReportFailed = (batch: MediaBatch) => {
  const failed = batch.failed_count > 0;
  failed && message.error($t('media.failed', { n: batch.failed_count }));
};

export const saveMediaBlob = (response: MediaFileResponse, fallback: string) => {
  const headerValue = response.headers['content-disposition'];
  const header = typeof headerValue === 'string' ? headerValue : '';
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1];
  const plain = /filename="?([^";]+)"?/i.exec(header)?.[1];
  const link = document.createElement('a');
  const url = URL.createObjectURL(response.data);
  link.href = url;
  link.download = decodeURIComponent((encoded || plain || fallback).trim());
  link.click();
  URL.revokeObjectURL(url);
};

const mediaOpLook = (key: MediaOpKey, state: MediaOpState) => {
  const visual = MEDIA_OPS_VISUAL[key];
  const overlay = {
    active: 'active' in visual ? visual.active : undefined,
    default: undefined,
    loading: 'loading' in visual ? visual.loading : undefined,
  }[state];
  const look = { ...visual.default, ...overlay };
  return look;
};

export const mediaOpAppearance = (key: MediaOpKey, state: MediaOpState) => mediaOpLook(key, state);

export const mediaColumnWidths = (containerWidth: number) =>
  columnWidths(MEDIA_LIST_COLUMN_SPECS, Math.max(0, containerWidth - MEDIA_SELECTION_WIDTH));

export const mediaGridColumns = (widths: Record<string, number>): VxeGridProps<MediaRow>['columns'] => [
  { align: 'center', minWidth: MEDIA_SELECTION_WIDTH, type: 'checkbox', width: MEDIA_SELECTION_WIDTH },
  { ...MEDIA_GRID_COLUMNS_ALIGN.name, field: 'name', minWidth: MEDIA_LIST_COLUMN_SPECS.name.min, title: $t('media.name'), width: widths.name },
  { ...MEDIA_GRID_COLUMNS_ALIGN.type, field: 'type', minWidth: MEDIA_LIST_COLUMN_SPECS.type.min, title: $t('media.type'), width: widths.type },
  { ...MEDIA_GRID_COLUMNS_ALIGN.width, field: 'width', minWidth: MEDIA_LIST_COLUMN_SPECS.width.min, title: $t('media.width'), width: widths.width },
  { ...MEDIA_GRID_COLUMNS_ALIGN.height, field: 'height', minWidth: MEDIA_LIST_COLUMN_SPECS.height.min, title: $t('media.height'), width: widths.height },
  { ...MEDIA_GRID_COLUMNS_ALIGN.fps, field: 'fps', minWidth: MEDIA_LIST_COLUMN_SPECS.fps.min, title: $t('media.fps'), width: widths.fps },
  { ...MEDIA_GRID_COLUMNS_ALIGN.duration, field: 'duration', minWidth: MEDIA_LIST_COLUMN_SPECS.duration.min, title: $t('media.duration'), width: widths.duration },
  { ...MEDIA_GRID_COLUMNS_ALIGN.size, field: 'size', minWidth: MEDIA_LIST_COLUMN_SPECS.size.min, title: $t('media.size'), width: widths.size },
  { ...MEDIA_GRID_COLUMNS_ALIGN.updatedAt, field: 'updated_at', minWidth: MEDIA_LIST_COLUMN_SPECS.updatedAt.min, slots: { default: 'updatedAt' }, title: $t('media.updatedAt'), width: widths.updatedAt },
  { ...MEDIA_GRID_COLUMNS_ALIGN.folder, field: 'folder', minWidth: MEDIA_LIST_COLUMN_SPECS.folder.min, slots: { default: 'folder' }, title: $t('media.folder'), width: widths.folder },
  { ...MEDIA_GRID_COLUMNS_ALIGN.ops, minWidth: MEDIA_LIST_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('media.ops'), width: widths.ops },
];

export const mediaGridOptions = (widths: Record<string, number>, query: MediaQuery): VxeGridProps<MediaRow> => ({
  border: MEDIA_VERTICAL_BORDER ? 'full' : false,
  columns: mediaGridColumns(widths),
  height: 'auto',
  pagerConfig: { pageSize: MEDIA_PAGE_SIZE },
  proxyConfig: { ajax: { query }, autoLoad: true, showLoading: false },
  rowConfig: { height: MEDIA_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
  tooltipConfig: { enterDelay: TOOLTIP_ENTER_DELAY },
});
