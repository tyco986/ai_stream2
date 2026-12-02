<script lang="ts" setup>
import type { EventRow } from './columns';

import { computed, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';
import { formatDateTime } from '@vben/utils';

import { useElementSize } from '@vueuse/core';
import { Button, Input } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { $t } from '#/locales';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';
import { eventColumnWidths, eventGridColumns, eventGridOptions } from './columns';
import { EVENT_TOOLBAR_ACTIONS } from './constants';

const wrapRef = ref<HTMLElement>();
const keyword = ref('');
const selectedCount = ref(0);
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));

const widths = computed(() => eventColumnWidths(width.value));

const syncSelected = (params: { records: EventRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<EventRow>({
  class: 'border',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: eventGridOptions(eventColumnWidths(0)),
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: eventGridColumns(value) });
});
</script>

<template>
  <Page auto-content-height>
    <div ref="wrapRef" class="h-full">
      <Grid>
        <template #toolbar-actions>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="action in EVENT_TOOLBAR_ACTIONS"
              :key="action.key"
              :disabled="action.needsSelection && !selectedCount"
              type="primary"
            >
              {{ $t(`event.${action.key}`) }}
            </Button>
          </div>
        </template>
        <template #toolbar-tools>
          <Input
            v-model:value="keyword"
            allow-clear
            class="w-52"
            :placeholder="$t('event.search')"
          />
        </template>
        <template #occurredAt="{ row }">
          {{ formatDateTime(row.occurred_at) }}
        </template>
        <template #source="{ row }">
          {{ row.stream_name || row.media_name || '' }}
        </template>
        <template #annotations>
          <Button size="small" type="link">{{ $t('event.annotations') }}</Button>
        </template>
        <template #ops>
          <Button size="small" type="link">{{ $t('event.preview') }}</Button>
          <Button size="small" type="link">{{ $t('event.read') }}</Button>
          <Button size="small" type="link">{{ $t('event.remove') }}</Button>
        </template>
      </Grid>
    </div>
  </Page>
</template>
