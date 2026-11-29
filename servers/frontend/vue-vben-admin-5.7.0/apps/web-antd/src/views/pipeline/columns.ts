import type { VxeGridProps } from '#/adapter/vxe-table';

import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import {
  PIPELINE_LIST_COLUMN_SPECS,
  PIPELINE_ROW_HEIGHT,
  PIPELINE_SELECTION_WIDTH,
} from './constants';

export interface PipelineRow {
  duration: null | number;
  end_time: null | string;
  gie_names: string[];
  id: string;
  name: string;
  start_time: null | string;
  status: 'degraded' | 'running' | 'starting' | 'stopped';
  type: string;
}

export const pipelineColumnWidths = (containerWidth: number) =>
  columnWidths(PIPELINE_LIST_COLUMN_SPECS, Math.max(0, containerWidth - PIPELINE_SELECTION_WIDTH));

export const pipelineGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<PipelineRow>['columns'] => [
  { align: 'center', minWidth: PIPELINE_SELECTION_WIDTH, type: 'checkbox', width: PIPELINE_SELECTION_WIDTH },
  { align: 'left', field: 'name', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.name.min, title: $t('pipeline.name'), width: widths.name },
  { align: 'center', field: 'type', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.type.min, title: $t('pipeline.type'), width: widths.type },
  { align: 'center', field: 'status', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.status.min, slots: { default: 'status' }, title: $t('pipeline.status'), width: widths.status },
  { align: 'center', field: 'gie_names', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.gie.min, slots: { default: 'gie' }, title: $t('pipeline.gie'), width: widths.gie },
  { align: 'center', field: 'start_time', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.startTime.min, slots: { default: 'startTime' }, title: $t('pipeline.startTime'), width: widths.startTime },
  { align: 'center', field: 'end_time', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.endTime.min, slots: { default: 'endTime' }, title: $t('pipeline.endTime'), width: widths.endTime },
  { align: 'center', field: 'duration', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.duration.min, slots: { default: 'duration' }, title: $t('pipeline.duration'), width: widths.duration },
  { align: 'center', headerAlign: 'center', minWidth: PIPELINE_LIST_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('pipeline.ops'), width: widths.ops },
];

export const pipelineGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<PipelineRow> => ({
  columns: pipelineGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: {},
  proxyConfig: { autoLoad: false, enabled: false },
  rowConfig: { height: PIPELINE_ROW_HEIGHT },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
});
