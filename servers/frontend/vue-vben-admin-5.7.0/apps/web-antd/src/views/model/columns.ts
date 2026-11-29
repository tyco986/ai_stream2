import type { VxeGridProps } from '#/adapter/vxe-table';

import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import { MODEL_LIST_COLUMN_SPECS, MODEL_ROW_HEIGHT, MODEL_SELECTION_WIDTH } from './constants';

export interface ModelRow {
  batch_mode: string;
  batch_size: number;
  built_at: null | string;
  id: string;
  name: string;
  precision: string;
  source_name: null | string;
  status: 'building' | 'built' | 'not_built';
  type: string;
}

export const modelColumnWidths = (containerWidth: number) =>
  columnWidths(MODEL_LIST_COLUMN_SPECS, Math.max(0, containerWidth - MODEL_SELECTION_WIDTH));

export const modelGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<ModelRow>['columns'] => [
  { align: 'center', minWidth: MODEL_SELECTION_WIDTH, type: 'checkbox', width: MODEL_SELECTION_WIDTH },
  { align: 'left', field: 'name', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.name.min, title: $t('model.name'), width: widths.name },
  { align: 'left', field: 'source_name', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.source.min, title: $t('model.source'), width: widths.source },
  { align: 'center', field: 'type', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.type.min, title: $t('model.type'), width: widths.type },
  { align: 'center', field: 'batch_size', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.batchSize.min, title: $t('model.batchSize'), width: widths.batchSize },
  { align: 'center', field: 'batch_mode', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.batchMode.min, title: $t('model.batchMode'), width: widths.batchMode },
  { align: 'center', field: 'precision', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.precision.min, title: $t('model.precision'), width: widths.precision },
  { align: 'center', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.classes.min, slots: { default: 'classes' }, title: $t('model.classes'), width: widths.classes },
  { align: 'center', field: 'status', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.status.min, slots: { default: 'status' }, title: $t('model.status'), width: widths.status },
  { align: 'center', field: 'built_at', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.builtAt.min, slots: { default: 'builtAt' }, title: $t('model.builtAt'), width: widths.builtAt },
  { align: 'center', headerAlign: 'center', minWidth: MODEL_LIST_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('model.ops'), width: widths.ops },
];

export const modelGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<ModelRow> => ({
  columns: modelGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: {},
  proxyConfig: { autoLoad: false, enabled: false },
  rowConfig: { height: MODEL_ROW_HEIGHT },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
});
