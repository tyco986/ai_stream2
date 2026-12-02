<script lang="ts" setup>
import type { ModelRow } from './columns';

import { computed, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';
import { formatDateTime } from '@vben/utils';

import { useElementSize } from '@vueuse/core';
import { Button, Input } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { $t } from '#/locales';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';
import { modelColumnWidths, modelGridColumns, modelGridOptions } from './columns';
import { MODEL_TOOLBAR_ACTIONS } from './constants';

const wrapRef = ref<HTMLElement>();
const keyword = ref('');
const selectedCount = ref(0);
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));

const widths = computed(() => modelColumnWidths(width.value));

const syncSelected = (params: { records: ModelRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<ModelRow>({
  class: 'border',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: modelGridOptions(modelColumnWidths(0)),
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: modelGridColumns(value) });
});
</script>

<template>
  <Page auto-content-height>
    <div ref="wrapRef" class="h-full">
      <Grid>
        <template #toolbar-actions>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="action in MODEL_TOOLBAR_ACTIONS"
              :key="action.key"
              :disabled="action.needsSelection && !selectedCount"
              type="primary"
            >
              {{ $t(`model.${action.key}`) }}
            </Button>
          </div>
        </template>
        <template #toolbar-tools>
          <Input
            v-model:value="keyword"
            allow-clear
            class="w-52"
            :placeholder="$t('model.search')"
          />
        </template>
        <template #classes>
          <Button size="small" type="link">{{ $t('model.classes') }}</Button>
        </template>
        <template #status="{ row }">
          {{ $t(`model.statusLabel.${row.status}`) }}
        </template>
        <template #builtAt="{ row }">
          {{ formatDateTime(row.built_at ?? undefined) }}
        </template>
        <template #ops>
          <Button size="small" type="link">{{ $t('model.build') }}</Button>
          <Button size="small" type="link">{{ $t('model.upload') }}</Button>
          <Button size="small" type="link">{{ $t('model.edit') }}</Button>
          <Button size="small" type="link">{{ $t('model.remove') }}</Button>
        </template>
      </Grid>
    </div>
  </Page>
</template>
