import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { ModelNodes, ModelRecord, ModelTypeRecipe, ModelWrite } from '#/api/model/model';

import {
  MODEL_CREATE_COLUMN_SPECS,
  MODEL_CREATE_DEVICES,
  MODEL_CREATE_GRID_COLUMNS_ALIGN,
  MODEL_CREATE_OPS,
  MODEL_CREATE_ROW_HEIGHT,
  MODEL_CREATE_SELECTION_WIDTH,
  MODEL_CREATE_SIZE,
  MODEL_CREATE_VERTICAL_BORDER,
} from '#/constants/model_create_const';
import { MODEL_SEARCH_WIDTH, MODEL_UNAVAILABLE } from '#/constants/model_const';
import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import { modelLabel, modelOpLook } from './columns';
import type { ModelCellIssue } from './model_required';
import { modelRequiredCellClassName } from './model_required';

export interface ModelCreateRow {
  batch_mode: string;
  batch_size: string;
  conf: string;
  device: string;
  file?: File;
  invalid?: Partial<Record<string, ModelCellIssue | undefined>>;
  iou: string;
  max_det: string;
  name: string;
  node: string;
  opt_level: string;
  precision: string;
  size: string;
  source: string;
  type: string;
}

export interface ModelClassRow {
  id: number;
  name: string;
}

const modelText = (value: null | number | string | undefined) => {
  const text = value === null || value === undefined ? '' : String(value);
  return text;
};

export const modelSearchSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    componentProps: {
      allowClear: true,
      placeholder: $t('model.search'),
      style: { width: `${MODEL_SEARCH_WIDTH}px` },
    },
    fieldName: 'search',
  },
];

export const modelCreateRow = (): ModelCreateRow => ({
  batch_mode: '',
  batch_size: '',
  conf: '',
  device: '',
  iou: '',
  max_det: '',
  name: '',
  node: '',
  opt_level: '',
  precision: '',
  size: '',
  source: '',
  type: '',
});

export const modelFieldLocked = (value: null | string | undefined) => value === MODEL_UNAVAILABLE;

export const modelCreateInputDisabled = (
  node: null | string | undefined,
  type: null | string | undefined,
  value?: null | string,
) => !node?.trim() || !type?.trim() || value === MODEL_UNAVAILABLE;

export const modelCreateNodeOptions = (nodes: ModelNodes) =>
  Object.values(nodes).map((item) => ({
    disabled: Object.keys(item.gpu).length === 0,
    label: item.system.name,
    value: item.system.name,
  }));

const modelCreateNumber = (value: string) => (value === MODEL_UNAVAILABLE ? null : Number(value));

export const modelCreateApplyType = (row: ModelCreateRow, recipe: ModelTypeRecipe | undefined) => {
  const modes = recipe?.options.batch_mode ?? [];
  const levels = recipe?.options.opt_level ?? [];
  const size = recipe?.options.size;
  row.batch_mode = modes[0] ?? '';
  row.batch_size = modelText(recipe?.batch_size);
  row.conf = modelText(recipe?.conf);
  row.device = modelText(recipe?.device);
  row.iou = modelText(recipe?.iou);
  row.max_det = modelText(recipe?.max_det);
  row.opt_level = modelText(levels[0]);
  row.precision = modelText(recipe?.precision);
  row.size = size === MODEL_UNAVAILABLE ? MODEL_UNAVAILABLE : recipe ? MODEL_CREATE_SIZE : '';
};

export const modelCreateItem = (row: ModelCreateRow): ModelWrite => ({
  batch_mode: row.batch_mode,
  batch_size: Number(row.batch_size),
  conf: modelCreateNumber(row.conf),
  device: Number(row.device),
  iou: modelCreateNumber(row.iou),
  max_det: modelCreateNumber(row.max_det),
  name: row.name.trim(),
  node: row.node.trim(),
  opt_level: Number(row.opt_level),
  precision: row.precision,
  type: row.type,
});

export const modelCreateIds = (rows: ModelRecord[]) =>
  Object.fromEntries(rows.map((row) => [row.name, row.id]));

export const modelCreateOption = (value: number | string) => ({ label: modelLabel(String(value)), value: String(value) });

export const modelCreateModeOptions = (recipe: ModelTypeRecipe | undefined) =>
  (recipe?.options.batch_mode ?? []).map((value) => modelCreateOption(value));

export const modelCreateLevelOptions = (recipe: ModelTypeRecipe | undefined) =>
  (recipe?.options.opt_level ?? []).map((value) => modelCreateOption(value));

export const modelCreatePrecisionOptions = (recipe: ModelTypeRecipe | undefined) =>
  (recipe?.options.precision ?? []).map((value) => ({ label: value, value }));

export const modelCreateSizeOptions = (recipe: ModelTypeRecipe | undefined) => {
  const size = recipe?.options.size;
  const keys = size && size !== MODEL_UNAVAILABLE ? Object.keys(size) : [];
  const listed = keys.includes(MODEL_CREATE_SIZE) ? keys : [MODEL_CREATE_SIZE, ...keys];
  const options = recipe && size !== MODEL_UNAVAILABLE ? listed.map((value) => ({ label: value, value })) : [];
  return options;
};

export const modelCreateDeviceOptions = () =>
  MODEL_CREATE_DEVICES.map((value) => ({ label: value, value }));

export const modelCreateAccept = (recipe: ModelTypeRecipe | undefined) =>
  (recipe?.source_suffixes ?? []).join(',');

export const modelCreateOpAppearance = (key: (typeof MODEL_CREATE_OPS)[number], chosen: boolean) =>
  modelOpLook(key, key === 'upload' && chosen ? 'active' : 'default');

export const modelClassRows = (classes: null | string[] | undefined): ModelClassRow[] => {
  const rows = Array.isArray(classes) ? classes.map((name, id) => ({ id, name })) : [];
  return rows;
};

export const modelCreateColumnWidths = (containerWidth: number) =>
  columnWidths(MODEL_CREATE_COLUMN_SPECS, Math.max(0, containerWidth - MODEL_CREATE_SELECTION_WIDTH));

export const modelCreateGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<ModelCreateRow>['columns'] => [
  { align: 'center', minWidth: MODEL_CREATE_SELECTION_WIDTH, type: 'checkbox', width: MODEL_CREATE_SELECTION_WIDTH },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.name, field: 'name', minWidth: MODEL_CREATE_COLUMN_SPECS.name.min, slots: { default: 'name' }, title: $t('model.name'), width: widths.name },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.node, field: 'node', minWidth: MODEL_CREATE_COLUMN_SPECS.node.min, slots: { default: 'node' }, title: $t('model.node'), width: widths.node },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.type, field: 'type', minWidth: MODEL_CREATE_COLUMN_SPECS.type.min, slots: { default: 'type' }, title: $t('model.type'), width: widths.type },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.source, field: 'source', minWidth: MODEL_CREATE_COLUMN_SPECS.source.min, slots: { default: 'source' }, title: $t('model.source'), width: widths.source },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.batchSize, field: 'batch_size', minWidth: MODEL_CREATE_COLUMN_SPECS.batchSize.min, slots: { default: 'batchSize' }, title: $t('model.batchSize'), width: widths.batchSize },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.batchMode, field: 'batch_mode', minWidth: MODEL_CREATE_COLUMN_SPECS.batchMode.min, slots: { default: 'batchMode' }, title: $t('model.batchMode'), width: widths.batchMode },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.size, field: 'size', minWidth: MODEL_CREATE_COLUMN_SPECS.size.min, slots: { default: 'size' }, title: $t('model.size'), width: widths.size },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.precision, field: 'precision', minWidth: MODEL_CREATE_COLUMN_SPECS.precision.min, slots: { default: 'precision' }, title: $t('model.precision'), width: widths.precision },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.optLevel, field: 'opt_level', minWidth: MODEL_CREATE_COLUMN_SPECS.optLevel.min, slots: { default: 'optLevel' }, title: $t('model.optLevel'), width: widths.optLevel },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.device, field: 'device', minWidth: MODEL_CREATE_COLUMN_SPECS.device.min, slots: { default: 'device' }, title: $t('model.device'), width: widths.device },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.maxDet, field: 'max_det', minWidth: MODEL_CREATE_COLUMN_SPECS.maxDet.min, slots: { default: 'maxDet' }, title: $t('model.maxDet'), width: widths.maxDet },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.conf, field: 'conf', minWidth: MODEL_CREATE_COLUMN_SPECS.conf.min, slots: { default: 'conf' }, title: $t('model.conf'), width: widths.conf },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.iou, field: 'iou', minWidth: MODEL_CREATE_COLUMN_SPECS.iou.min, slots: { default: 'iou' }, title: $t('model.iou'), width: widths.iou },
  { ...MODEL_CREATE_GRID_COLUMNS_ALIGN.ops, minWidth: MODEL_CREATE_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('model.ops'), width: widths.ops },
];

export const modelCreateGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<ModelCreateRow> => ({
  border: MODEL_CREATE_VERTICAL_BORDER ? 'full' : false,
  cellClassName: modelRequiredCellClassName,
  columns: modelCreateGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: { enabled: false },
  rowConfig: { height: MODEL_CREATE_ROW_HEIGHT },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: false,
});

export const modelClassGridColumns = (): VxeGridProps<ModelClassRow>['columns'] => [
  { align: 'center', field: 'id', headerAlign: 'center', minWidth: 120, title: $t('model.classId'), width: 120 },
  { align: 'left', field: 'name', headerAlign: 'center', minWidth: 160, title: $t('model.className') },
];

export const modelClassGridOptions = (): VxeGridProps<ModelClassRow> => ({
  border: MODEL_CREATE_VERTICAL_BORDER ? 'full' : false,
  columns: modelClassGridColumns(),
  data: [],
  height: 360,
  pagerConfig: { enabled: false },
  rowConfig: { height: MODEL_CREATE_ROW_HEIGHT },
  showHeaderOverflow: true,
  showOverflow: true,
});
