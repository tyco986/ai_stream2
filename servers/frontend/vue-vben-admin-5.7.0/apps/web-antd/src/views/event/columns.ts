import type { VxeGridProps } from '#/adapter/vxe-table';

import { $t } from '#/locales';
import { columnWidths } from '#/utils/columnWidth/columnWidth';

import { EVENT_LIST_COLUMN_SPECS, EVENT_ROW_HEIGHT, EVENT_SELECTION_WIDTH } from './constants';

export interface EventRow {
  event_code: string;
  event_label: string;
  id: string;
  media_name: null | string;
  occurred_at: string;
  pipeline_name: null | string;
  stream_name: null | string;
}

export const eventColumnWidths = (containerWidth: number) =>
  columnWidths(EVENT_LIST_COLUMN_SPECS, Math.max(0, containerWidth - EVENT_SELECTION_WIDTH));

export const eventGridColumns = (
  widths: Record<string, number>,
): VxeGridProps<EventRow>['columns'] => [
  { align: 'center', minWidth: EVENT_SELECTION_WIDTH, type: 'checkbox', width: EVENT_SELECTION_WIDTH },
  { align: 'center', field: 'occurred_at', headerAlign: 'center', minWidth: EVENT_LIST_COLUMN_SPECS.occurredAt.min, slots: { default: 'occurredAt' }, title: $t('event.occurredAt'), width: widths.occurredAt },
  { align: 'center', field: 'event_code', headerAlign: 'center', minWidth: EVENT_LIST_COLUMN_SPECS.eventCode.min, title: $t('event.eventCode'), width: widths.eventCode },
  { align: 'left', field: 'event_label', headerAlign: 'center', minWidth: EVENT_LIST_COLUMN_SPECS.eventLabel.min, title: $t('event.eventLabel'), width: widths.eventLabel },
  { align: 'left', field: 'pipeline_name', headerAlign: 'center', minWidth: EVENT_LIST_COLUMN_SPECS.pipeline.min, title: $t('event.pipeline'), width: widths.pipeline },
  { align: 'left', headerAlign: 'center', minWidth: EVENT_LIST_COLUMN_SPECS.source.min, slots: { default: 'source' }, title: $t('event.source'), width: widths.source },
  { align: 'center', headerAlign: 'center', minWidth: EVENT_LIST_COLUMN_SPECS.annotations.min, slots: { default: 'annotations' }, title: $t('event.annotations'), width: widths.annotations },
  { align: 'center', headerAlign: 'center', minWidth: EVENT_LIST_COLUMN_SPECS.ops.min, slots: { default: 'ops' }, title: $t('event.ops'), width: widths.ops },
];

export const eventGridOptions = (
  widths: Record<string, number>,
): VxeGridProps<EventRow> => ({
  columns: eventGridColumns(widths),
  data: [],
  height: 'auto',
  pagerConfig: {},
  proxyConfig: { autoLoad: false, enabled: false },
  rowConfig: { height: EVENT_ROW_HEIGHT },
  scrollX: { enabled: true },
  showHeaderOverflow: true,
  showOverflow: true,
});
