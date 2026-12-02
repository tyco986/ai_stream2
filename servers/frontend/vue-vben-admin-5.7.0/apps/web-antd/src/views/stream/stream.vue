<script lang="ts" setup>
import type { StreamGroupRaw } from '#/api/stream/stream_group';
import type { StreamGroupNode, StreamGroupTreeNode } from './stream_group_tree';
import type { StreamRow } from './stream';

import { computed, onMounted, provide, ref, watch } from 'vue';

import { Page, useVbenModal, VbenIconButton } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';
import { formatDateTime } from '@vben/utils';

import { useElementSize } from '@vueuse/core';
import { Button, Input } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteStream,
  listStreams,
  mountStreams,
  probeStream,
  probeStreams,
  recordStreams,
  removeStreams,
  unmountStreams,
  unrecordStreams,
} from '#/api/stream/stream';
import { getStreamGroupTree } from '#/api/stream/stream_group';
import { STREAM_OPS, STREAM_PAGE_SIZE, STREAM_STATUS_CLASS, STREAM_TOOLBAR_ACTIONS } from '#/constants/stream_const';
import { ALL_GROUP_ID } from '#/constants/stream_group_tree_const';
import { $t } from '#/locales';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import {
  streamColumnWidths,
  streamGridColumns,
  streamGridOptions,
  streamOpAppearance,
} from './stream';
import StreamCreateModal from './stream_create.vue';
import { streamGroupTreeWithParent } from './stream_group_tree';
import StreamGroupTree from './stream_group_tree.vue';
import StreamOpsEditModal from './stream_ops_edit.vue';
import { STREAM_PAGE } from './stream_page';

const [CreateModal, createModalApi] = useVbenModal({
  connectedComponent: StreamCreateModal,
});

const [EditModal, editModalApi] = useVbenModal({
  connectedComponent: StreamOpsEditModal,
});

const wrapRef = ref<HTMLElement>();
const keyword = ref('');
const groupId = ref(ALL_GROUP_ID);
const streamId = ref('');
const tree = ref<StreamGroupNode[]>([]);
const selectedCount = ref(0);
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));

const widths = computed(() => streamColumnWidths(width.value));

const queryStreams = ({
  page,
}: {
  page: { currentPage: number; pageSize: number };
}) =>
  listStreams({
    group_id: groupId.value,
    page: page.currentPage,
    page_size: page.pageSize || STREAM_PAGE_SIZE,
    ...(keyword.value ? { search: keyword.value } : {}),
    ...(streamId.value ? { stream_id: streamId.value } : {}),
  });

const syncSelected = (params: { records: StreamRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<StreamRow>({
  class: 'border',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: streamGridOptions(streamColumnWidths(0), queryStreams),
});

const selectedIds = () => gridApi.grid.getCheckboxRecords().map((row) => row.id);

const reloadStreams = async () => {
  await gridApi.reload();
  selectedCount.value = gridApi.grid?.getCheckboxRecords?.().length ?? 0;
};

const refreshStreams = async () => {
  await gridApi.grid?.setCurrentPage(1);
  await gridApi.query();
  selectedCount.value = gridApi.grid?.getCheckboxRecords?.().length ?? 0;
};

const replaceTree = (root: StreamGroupRaw) => {
  const node = streamGroupTreeWithParent(root, null);
  tree.value = node.type === 'group' ? [node] : [];
};

const loadTree = async () => {
  replaceTree(await getStreamGroupTree());
};

provide(STREAM_PAGE, {
  loadTree,
  reloadStreams,
  replaceTree,
  tree,
});

const batchActions = {
  mount: mountStreams,
  probe: probeStreams,
  record: recordStreams,
  remove: removeStreams,
  unmount: unmountStreams,
  unrecord: unrecordStreams,
} as const;

const runBatch = async (key: keyof typeof batchActions) => {
  await batchActions[key](selectedIds());
  await reloadStreams();
  await (key === 'remove' ? loadTree() : Promise.resolve());
};

const toolbarHandlers: Record<(typeof STREAM_TOOLBAR_ACTIONS)[number]['key'], () => void> = {
  create: () => createModalApi.open(),
  mount: () => runBatch('mount'),
  probe: () => runBatch('probe'),
  record: () => runBatch('record'),
  remove: () => runBatch('remove'),
  unmount: () => runBatch('unmount'),
  unrecord: () => runBatch('unrecord'),
};

const rowActions = {
  mount: (row: StreamRow) => (row.mount ? unmountStreams([row.id]) : mountStreams([row.id])),
  probe: (row: StreamRow) => probeStream(row.id),
  record: (row: StreamRow) => (row.record ? unrecordStreams([row.id]) : recordStreams([row.id])),
  remove: (row: StreamRow) => deleteStream(row.id),
};

const runRow = async (row: StreamRow, key: keyof typeof rowActions) => {
  await rowActions[key](row);
  await reloadStreams();
  await (key === 'remove' ? loadTree() : Promise.resolve());
};

const opsHandlers: Record<(typeof STREAM_OPS)[number], (row: StreamRow) => void> = {
  edit: (row) => editModalApi.setData(row).open(),
  mount: (row) => runRow(row, 'mount'),
  probe: (row) => runRow(row, 'probe'),
  record: (row) => runRow(row, 'record'),
  remove: (row) => runRow(row, 'remove'),
};

const selectGroup = (item: { value: StreamGroupTreeNode }) => {
  const node = item.value;
  groupId.value = node.type === 'group' ? node.id : groupId.value;
  streamId.value = node.type === 'stream' ? node.id : '';
  refreshStreams();
};

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: streamGridColumns(value) });
});

watch(keyword, () => {
  reloadStreams();
});

onMounted(() => {
  loadTree();
});
</script>

<template>
  <Page auto-content-height>
    <CreateModal />
    <EditModal />
    <div class="flex h-full min-h-0">
      <StreamGroupTree
        :selected-id="streamId || groupId"
        :tree-data="tree"
        @select="selectGroup"
      />
      <div ref="wrapRef" class="h-full min-w-0 flex-1">
        <Grid>
          <template #toolbar-actions>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="action in STREAM_TOOLBAR_ACTIONS"
                :key="action.key"
                :disabled="action.needsSelection && !selectedCount"
                type="primary"
                @click="toolbarHandlers[action.key]()"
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
            <span :class="STREAM_STATUS_CLASS[row.status]">
              {{ $t(`stream.statusLabel.${row.status}`) }}
            </span>
          </template>
          <template #probedAt="{ row }">
            {{ formatDateTime(row.probed_at ?? undefined) }}
          </template>
          <template #ops="{ row }">
            <div class="inline-flex">
              <VbenIconButton
                v-for="key in STREAM_OPS"
                :key="key"
                :tooltip="$t(`stream.${key}`)"
                @click="opsHandlers[key](row)"
              >
                <IconifyIcon
                  class="size-4"
                  :class="[streamOpAppearance(row, key).color, streamOpAppearance(row, key).animate]"
                  :icon="streamOpAppearance(row, key).icon"
                />
              </VbenIconButton>
            </div>
          </template>
        </Grid>
      </div>
    </div>
  </Page>
</template>
