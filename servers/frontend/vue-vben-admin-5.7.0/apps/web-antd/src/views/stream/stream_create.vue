<script lang="ts" setup>
import type { StreamCreateRow } from './stream_create';
import type { StreamPageApi } from './stream_page';

import { computed, inject, ref, watch } from 'vue';

import { useVbenModal, VbenButton, VbenIconButton } from '@vben/common-ui';
import { Plus, Trash2 } from '@vben/icons';

import { useElementSize, useWindowSize } from '@vueuse/core';
import { Input, Select } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { createStreams } from '#/api/stream/stream';
import { STREAM_CREATE_MODAL_PLACEMENT, STREAM_CREATE_MODAL_WIDTH } from '#/constants/stream_create_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import {
  streamCreateColumnWidths,
  streamCreateGridColumns,
  streamCreateGridOptions,
  streamCreateGroupId,
  streamCreateGroupOptions,
  streamCreateRow,
} from './stream_create';
import { STREAM_PAGE } from './stream_page';

const STREAM_CREATE_MODAL_PREFIX = 'stream-create';

const STREAM_CREATE_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--stream-create-modal-left)]! top-[var(--stream-create-modal-top)]! h-[var(--stream-create-modal-height)]! max-h-none! w-[var(--stream-create-modal-width)]! max-w-none! transform-[translate(var(--stream-create-modal-tx),var(--stream-create-modal-ty))]! transition-none!';

const STREAM_CREATE_DROPDOWN_Z_INDEX = 3000;

const opened = ref(false);
const wrapRef = ref<HTMLElement>();
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => streamCreateColumnWidths(width.value));
const page = inject(STREAM_PAGE) as StreamPageApi;
const groupOptions = computed(() => streamCreateGroupOptions(page.tree.value));

const [Grid, gridApi] = useVbenVxeGrid<StreamCreateRow>({
  class: 'min-h-0 flex-1',
  gridClass: 'p-0',
  gridOptions: streamCreateGridOptions(streamCreateColumnWidths(0)),
});

const syncModalFrame = () => {
  applyModalPlacement(STREAM_CREATE_MODAL_PREFIX, STREAM_CREATE_MODAL_PLACEMENT);
  applyModalSize(
    STREAM_CREATE_MODAL_PREFIX,
    modalSize(STREAM_CREATE_MODAL_WIDTH, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(STREAM_CREATE_MODAL_PREFIX);
  clearModalSize(STREAM_CREATE_MODAL_PREFIX);
};

const rows = ref<StreamCreateRow[]>([]);

const syncConfirm = () => {
  modalApi.setState({ confirmDisabled: rows.value.length === 0 });
};

const addRow = () => {
  rows.value = [...rows.value, streamCreateRow()];
  syncConfirm();
};

const removeRow = (index: number) => {
  rows.value = rows.value.slice(0, index).concat(rows.value.slice(index + 1));
  syncConfirm();
};

const updateRow = (
  index: number,
  field: 'group_id' | 'name' | 'url',
  value: null | string | undefined,
) => {
  const row = rows.value[index];
  const next = {
    group_id: streamCreateGroupId,
    name: (item: null | string | undefined) => item ?? '',
    url: (item: null | string | undefined) => item ?? '',
  }[field](value);
  if (row) {
    row[field] = next;
  }
};

const confirmCreate = async () => {
  const items = rows.value.map((row) => ({
    group_id: streamCreateGroupId(row.group_id),
    name: row.name,
    url: row.url,
  }));
  await createStreams(items);
  await page.reloadStreams();
  await page.loadTree();
  modalApi.close();
};

const [Modal, modalApi] = useVbenModal({
  class: STREAM_CREATE_MODAL_CLASS,
  confirmDisabled: true,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  fullscreenButton: false,
  onConfirm() {
    confirmCreate();
  },
  onOpenChange(isOpen) {
    opened.value = isOpen;
    rows.value = [];
    syncConfirm();
    isOpen ? syncModalFrame() : clearModalFrame();
  },
  title: $t('stream.create'),
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: streamCreateGridColumns(value) });
});

watch([windowWidth, windowHeight], () => {
  if (opened.value) {
    syncModalFrame();
  }
});
</script>

<template>
  <Modal>
    <div ref="wrapRef" class="flex h-full min-h-0 flex-col gap-2">
      <Grid :table-data="rows">
        <template #name="{ rowIndex }">
          <Input
            allow-clear
            size="small"
            :value="rows[rowIndex]?.name"
            @update:value="(value) => updateRow(rowIndex, 'name', value)"
          />
        </template>
        <template #url="{ rowIndex }">
          <Input
            allow-clear
            size="small"
            :value="rows[rowIndex]?.url"
            @update:value="(value) => updateRow(rowIndex, 'url', value)"
          />
        </template>
        <template #group="{ rowIndex }">
          <Select
            allow-clear
            class="w-full"
            :dropdown-style="{ zIndex: STREAM_CREATE_DROPDOWN_Z_INDEX }"
            :options="groupOptions"
            size="small"
            :value="streamCreateGroupId(rows[rowIndex]?.group_id)"
            @update:value="(value) => updateRow(rowIndex, 'group_id', value as null | string | undefined)"
          />
        </template>
        <template #ops="{ rowIndex }">
          <VbenIconButton
            class="text-destructive hover:text-destructive"
            :tooltip="$t('stream.remove')"
            @click="removeRow(rowIndex)"
          >
            <Trash2 class="size-4" />
          </VbenIconButton>
        </template>
      </Grid>
      <VbenButton class="w-full shrink-0" @click="addRow">
        <Plus class="size-4" :stroke-width="3" />
      </VbenButton>
    </div>
  </Modal>
</template>
