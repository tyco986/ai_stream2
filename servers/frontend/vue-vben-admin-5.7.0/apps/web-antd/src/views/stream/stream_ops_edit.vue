<script lang="ts" setup>
import type { StreamRow } from './stream';
import type { StreamOpsEditRow } from './stream_ops_edit';
import type { StreamPageApi } from './stream_page';

import { computed, inject, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useElementSize, useWindowSize } from '@vueuse/core';
import { Input, Select } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { updateStream } from '#/api/stream/stream';
import {
  STREAM_OPS_EDIT_MODAL_PLACEMENT,
  STREAM_OPS_EDIT_MODAL_WIDTH,
} from '#/constants/stream_ops_edit_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSizeWithFixedHeight } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import { streamCreateGroupId, streamCreateGroupOptions } from './stream_create';
import { STREAM_PAGE } from './stream_page';
import {
  streamOpsEditColumnWidths,
  streamOpsEditGridColumns,
  streamOpsEditGridOptions,
  streamOpsEditGroupId,
  streamOpsEditRow,
} from './stream_ops_edit';

const STREAM_OPS_EDIT_MODAL_PREFIX = 'stream-ops-edit';

const STREAM_OPS_EDIT_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--stream-ops-edit-modal-left)]! top-[var(--stream-ops-edit-modal-top)]! h-[var(--stream-ops-edit-modal-height)]! max-h-none! w-[var(--stream-ops-edit-modal-width)]! max-w-none! transform-[translate(var(--stream-ops-edit-modal-tx),var(--stream-ops-edit-modal-ty))]!';

const STREAM_OPS_EDIT_DROPDOWN_Z_INDEX = 3000;

const opened = ref(false);
const wrapRef = ref<HTMLElement>();
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => streamOpsEditColumnWidths(width.value));
const page = inject(STREAM_PAGE) as StreamPageApi;
const groupOptions = computed(() => streamCreateGroupOptions(page.tree.value));
const source = ref<StreamRow>();

const [Grid, gridApi] = useVbenVxeGrid<StreamOpsEditRow>({
  class: 'min-h-0 flex-1',
  gridClass: 'p-0',
  gridOptions: streamOpsEditGridOptions(streamOpsEditColumnWidths(0)),
});

const syncModalFrame = () => {
  applyModalPlacement(STREAM_OPS_EDIT_MODAL_PREFIX, STREAM_OPS_EDIT_MODAL_PLACEMENT);
  applyModalSize(
    STREAM_OPS_EDIT_MODAL_PREFIX,
    modalSizeWithFixedHeight(STREAM_OPS_EDIT_MODAL_WIDTH, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(STREAM_OPS_EDIT_MODAL_PREFIX);
  clearModalSize(STREAM_OPS_EDIT_MODAL_PREFIX);
};

const confirmEdit = async () => {
  const row = (gridApi.grid.getData() as StreamOpsEditRow[])[0];
  const current = source.value;
  const previousGroupId = current
    ? streamOpsEditGroupId(page.tree.value, current.group_name)
    : '';
  await (row
    ? updateStream(row.id, {
        group_id: row.group_id,
        name: row.name,
        url: row.url,
      })
    : Promise.resolve());
  await page.reloadStreams();
  const treeChanged = Boolean(
    row && current && (current.name !== row.name || previousGroupId !== row.group_id),
  );
  await (treeChanged ? page.loadTree() : Promise.resolve());
  await (row ? modalApi.close() : Promise.resolve());
};

const [Modal, modalApi] = useVbenModal({
  class: STREAM_OPS_EDIT_MODAL_CLASS,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  fullscreenButton: false,
  onConfirm() {
    confirmEdit();
  },
  onOpenChange(isOpen) {
    opened.value = isOpen;
    source.value = modalApi.getData<StreamRow>();
    gridApi.setGridOptions({
      data: isOpen && source.value ? [streamOpsEditRow(source.value, page.tree.value)] : [],
    });
    isOpen ? syncModalFrame() : clearModalFrame();
  },
  title: $t('stream.edit'),
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: streamOpsEditGridColumns(value) });
});

watch([windowWidth, windowHeight], () => {
  if (opened.value) {
    syncModalFrame();
  }
});
</script>

<template>
  <Modal>
    <div ref="wrapRef" class="flex h-full min-h-0 flex-col">
      <Grid>
        <template #name="{ row }">
          <Input v-model:value="row.name" allow-clear size="small" />
        </template>
        <template #url="{ row }">
          <Input v-model:value="row.url" allow-clear size="small" />
        </template>
        <template #group="{ row }">
          <Select
            allow-clear
            class="w-full"
            :dropdown-style="{ zIndex: STREAM_OPS_EDIT_DROPDOWN_Z_INDEX }"
            :options="groupOptions"
            size="small"
            :value="row.group_id"
            @update:value="(value) => { row.group_id = streamCreateGroupId(value as null | string | undefined); }"
          />
        </template>
      </Grid>
    </div>
  </Modal>
</template>
