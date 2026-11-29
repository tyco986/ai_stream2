<script lang="ts" setup>
import type { StreamRow } from './columns';

import { computed, ref, watch } from 'vue';

import { Page, Tree } from '@vben/common-ui';

import { useElementSize } from '@vueuse/core';
import { Button, Input } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { $t } from '#/locales';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';
import { streamColumnWidths, streamGridColumns, streamGridOptions } from './columns';
import {
  ALL_GROUP_ID,
  STREAM_GROUP_TREE,
  STREAM_GROUP_TREE_WIDTH,
  STREAM_TOOLBAR_ACTIONS,
} from './constants';

const wrapRef = ref<HTMLElement>();
const keyword = ref('');
const selectedCount = ref(0);
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));

const widths = computed(() => streamColumnWidths(width.value));

const syncSelected = (params: { records: StreamRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<StreamRow>({
  class: 'border',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: streamGridOptions(streamColumnWidths(0)),
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: streamGridColumns(value) });
});
</script>

<template>
  <Page auto-content-height>
    <div class="flex h-full min-h-0">
      <aside
        class="stream-group-tree h-full shrink-0 overflow-auto pr-2"
        :style="{ width: `${STREAM_GROUP_TREE_WIDTH}px` }"
      >
        <Tree
          bordered
          class="h-full bg-card font-normal"
          :default-expanded-level="3"
          label-field="name"
          :show-icon="false"
          :tree-data="STREAM_GROUP_TREE"
          value-field="id"
        >
          <template #node="{ value }">
            {{ value.id === ALL_GROUP_ID ? $t('stream.all') : value.name }}
          </template>
        </Tree>
      </aside>
      <div ref="wrapRef" class="h-full min-w-0 flex-1">
        <Grid>
          <template #toolbar-actions>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="action in STREAM_TOOLBAR_ACTIONS"
                :key="action.key"
                :disabled="action.needsSelection && !selectedCount"
                type="primary"
              >
                {{ $t(`stream.${action.key}`) }}
              </Button>
            </div>
          </template>
          <template #toolbar-tools>
            <Input
              v-model:value="keyword"
              allow-clear
              class="w-52"
              :placeholder="$t('stream.search')"
            />
          </template>
          <template #status="{ row }">
            {{ $t(`stream.statusLabel.${row.status}`) }}
          </template>
          <template #probedAt="{ row }">
            {{ row.probed_at ?? '' }}
          </template>
          <template #ops>
            <Button size="small" type="link">{{ $t('stream.mount') }}</Button>
            <Button size="small" type="link">{{ $t('stream.record') }}</Button>
            <Button size="small" type="link">{{ $t('stream.probe') }}</Button>
            <Button size="small" type="link">{{ $t('stream.edit') }}</Button>
            <Button size="small" type="link">{{ $t('stream.remove') }}</Button>
          </template>
        </Grid>
      </div>
    </div>
  </Page>
</template>

<style scoped>
.stream-group-tree :deep(.container > div:has(.item-all-checkbox)) {
  display: none;
}
</style>
