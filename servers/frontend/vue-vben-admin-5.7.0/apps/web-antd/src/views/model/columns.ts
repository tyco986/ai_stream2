import type { VxeGridProps } from '#/adapter/vxe-table';

import type { ModelList, ModelRecord } from '#/api/model/model';

import { TOOLTIP_ENTER_DELAY } from '#/constants/global_const';
import {
  MODEL_GRID_COLUMNS_ALIGN,
  MODEL_LABEL,
  MODEL_LIST_COLUMN_SPECS,
  MODEL_OPS_VISUAL,
  MODEL_PAGE_SIZE,
  MODEL_ROW_HEIGHT,
  MODEL_SELECTION_WIDTH,
  MODEL_VERTICAL_BORDER,
} from '#/constants/model_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

export type ModelRow = ModelRecord;

export type ModelOpKey = keyof typeof MODEL_OPS_VISUAL;

export type ModelOpState = 'active' | 'default' | 'loading';

type ModelQuery = (params: {
  page: { currentPage: number; pageSize: number };
}) => Promise<ModelList>;

export const modelLabel = (value: null | string | undefined) => {
  const known = value !== null && value !== undefined && value in MODEL_LABEL;
  const label = known ? MODEL_LABEL[value as keyof typeof MODEL_LABEL] : value ?? '';
  return label;
};

export const modelOpState = (row: ModelRow, key: ModelOpKey, pending: boolean): ModelOpState => {
  const active = {
    build: row.status === 'built',
    remove: false,
    upload: Boolean(row.source_name),
  }[key];
  const remote = key === 'build' && row.status === 'building';
  const state: ModelOpState = pending || remote ? 'loading' : active ? 'active' : 'default';
  return state;
};

export const modelOpLook = (key: ModelOpKey, state: ModelOpState) => {
  const visual = MODEL_OPS_VISUAL[key];
  const overlay = {
    active: 'active' in visual ? visual.active : undefined,
    default: undefined,
    loading: 'loading' in visual ? visual.loading : undefined,
  }[state];
  const look = { ...visual.default, ...overlay };
  return look;
};

export const modelOpAppearance = (row: ModelRow, key: ModelOpKey, pending: boolean) =>
  modelOpLook(key, modelOpState(row, key, pending));

export const modelColumnWidths = (containerWidth: number) =>
  columnWidths(MODEL_LIST_COLUMN_SPECS, Math.max(0, containerWidth - MODEL_SELECTION_WIDTH));

export const modelGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<ModelRow>['columns'] => [
  { align: 'center', minWidth: MODEL_SELECTION_WIDTH, type: 'checkbox', width: MODEL_SELECTION_WIDTH },
  { ...MODEL_GRID_COLUMNS_ALIGN.name, field: 'name', minWidth: MODEL_LIST_COLUMN_SPECS.name.min, title: $t('model.name'), width: widths.name },
  { ...MODEL_GRID_COLUMNS_ALIGN.source, field: 'source_name', minWidth: MODEL_LIST_COLUMN_SPECS.source.min, title: $t('model.source'), width: widths.source },
  { ...MODEL_GRID_COLUMNS_ALIGN.type, field: 'type', minWidth: MODEL_LIST_COLUMN_SPECS.type.min, title: $t('model.type'), width: widths.type },
  { ...MODEL_GRID_COLUMNS_ALIGN.classes, field: 'num_class', minWidth: MODEL_LIST_COLUMN_SPECS.classes.min, slots: { default: 'classes' }, title: $t('model.classes'), width: widths.classes },
  { ...MODEL_GRID_COLUMNS_ALIGN.batchMode, field: 'batch_mode', minWidth: MODEL_LIST_COLUMN_SPECS.batchMode.min, slots: { default: 'batchMode' }, title: $t('model.batchMode'), width: widths.batchMode },
  { ...MODEL_GRID_COLUMNS_ALIGN.batchSize, field: 'batch_size', minWidth: MODEL_LIST_COLUMN_SPECS.batchSize.min, title: $t('model.batchSize'), width: widths.batchSize },
  { ...MODEL_GRID_COLUMNS_ALIGN.status, field: 'status', minWidth: MODEL_LIST_COLUMN_SPECS.status.min, slots: { default: 'status' }, title: $t('model.status'), width: widths.status },
  { ...MODEL_GRID_COLUMNS_ALIGN.builtAt, field: 'built_at', minWidth: MODEL_LIST_COLUMN_SPECS.builtAt.min, slots: { default: 'builtAt' }, title: $t('model.builtAt'), width: widths.builtAt },
  { ...MODEL_GRID_COLUMNS_ALIGN.ops, minWidth: MODEL_LIST_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('model.ops'), width: widths.ops },
];

export const modelGridOptions = (
  widths: Record<string, number>,
  query: ModelQuery,
): VxeGridProps<ModelRow> => ({
  border: MODEL_VERTICAL_BORDER ? 'full' : false,
  columns: modelGridColumns(widths),
  height: 'auto',
  pagerConfig: { pageSize: MODEL_PAGE_SIZE },
  proxyConfig: { ajax: { query }, showLoading: false },
  rowConfig: { height: MODEL_ROW_HEIGHT, keyField: 'id' },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
  tooltipConfig: { enterDelay: TOOLTIP_ENTER_DELAY },
});
