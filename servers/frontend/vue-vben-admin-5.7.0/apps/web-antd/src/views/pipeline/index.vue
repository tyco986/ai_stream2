<script lang="ts" setup>
import type { PipelineRow } from './columns';

import { computed, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import { useElementSize } from '@vueuse/core';
import { Button, Input } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { $t } from '#/locales';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';
import { pipelineColumnWidths, pipelineGridColumns, pipelineGridOptions } from './columns';
import { PIPELINE_TOOLBAR_ACTIONS } from './constants';

const wrapRef = ref<HTMLElement>();
const keyword = ref('');
const selectedCount = ref(0);
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));

const widths = computed(() => pipelineColumnWidths(width.value));

const syncSelected = (params: { records: PipelineRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<PipelineRow>({
  class: 'border',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: pipelineGridOptions(pipelineColumnWidths(0)),
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: pipelineGridColumns(value) });
});
</script>

<template>
  <Page auto-content-height>
    <div ref="wrapRef" class="h-full">
      <Grid>
        <template #toolbar-actions>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="action in PIPELINE_TOOLBAR_ACTIONS"
              :key="action.key"
              :disabled="action.needsSelection && !selectedCount"
              type="primary"
            >
              {{ $t(`pipeline.${action.key}`) }}
            </Button>
          </div>
        </template>
        <template #toolbar-tools>
          <Input
            v-model:value="keyword"
            allow-clear
            class="w-52"
            :placeholder="$t('pipeline.search')"
          />
        </template>
        <template #status="{ row }">
          {{ $t(`pipeline.statusLabel.${row.status}`) }}
        </template>
        <template #gie="{ row }">
          {{ row.gie_names.join(', ') }}
        </template>
        <template #startTime="{ row }">
          {{ row.start_time ?? '' }}
        </template>
        <template #endTime="{ row }">
          {{ row.end_time ?? '' }}
        </template>
        <template #duration="{ row }">
          {{ row.duration ?? '' }}
        </template>
        <template #ops>
          <Button size="small" type="link">{{ $t('pipeline.start') }}</Button>
          <Button size="small" type="link">{{ $t('pipeline.logs') }}</Button>
          <Button size="small" type="link">{{ $t('pipeline.probe') }}</Button>
          <Button size="small" type="link">{{ $t('pipeline.edit') }}</Button>
          <Button size="small" type="link">{{ $t('pipeline.remove') }}</Button>
        </template>
      </Grid>
    </div>
  </Page>
</template>
