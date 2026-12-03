<script lang="ts" setup>
import type { StreamMap } from '#/api/stream/stream';
import type { StreamCreateRow } from './stream_create';
import type { StreamPageApi } from './stream_page';

import { computed, inject, ref, watch } from 'vue';

import { useVbenModal, VbenButton, VbenIconButton } from '@vben/common-ui';
import { IconifyIcon, Plus } from '@vben/icons';

import { useElementSize, useWindowSize } from '@vueuse/core';
import { Button, Input, Select } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { createStreams, listStreamsMap, probeRtsp } from '#/api/stream/stream';
import {
  STREAM_CREATE_MODAL_PLACEMENT,
  STREAM_CREATE_MODAL_WIDTH,
  STREAM_CREATE_OPS,
  STREAM_CREATE_TOOLBAR_ACTIONS,
} from '#/constants/stream_create_const';
import { STREAM_MAP_COLUMNS } from '#/constants/stream_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import {
  streamCreateApplyProbe,
  streamCreateColumnWidths,
  streamCreateGridColumns,
  streamCreateGridOptions,
  streamCreateGroupId,
  streamCreateGroupOptions,
  streamCreateItem,
  streamCreateOpAppearance,
  streamCreateRow,
} from './stream_create';
import { STREAM_PAGE } from './stream_page';
import { markStreamRequiredInvalid, streamRequiredFieldChanged } from './stream_required';

const STREAM_CREATE_MODAL_PREFIX = 'stream-create';

const STREAM_CREATE_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--stream-create-modal-left)]! top-[var(--stream-create-modal-top)]! h-[var(--stream-create-modal-height)]! max-h-none! w-[var(--stream-create-modal-width)]! max-w-none! transform-[translate(var(--stream-create-modal-tx),var(--stream-create-modal-ty))]! transition-none!';

const STREAM_CREATE_DROPDOWN_Z_INDEX = 3000;

const taken = ref<StreamMap>({ name: {}, url: {} });
const opened = ref(false);
const wrapRef = ref<HTMLElement>();
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => streamCreateColumnWidths(width.value));
const page = inject(STREAM_PAGE) as StreamPageApi;
const groupOptions = computed(() => streamCreateGroupOptions(page.tree.value));
const selectedCount = ref(0);
const probing = ref(new Set<StreamCreateRow>());

const syncSelected = (params: { records: StreamCreateRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<StreamCreateRow>({
  class: 'min-h-0 flex-1 rounded-none',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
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
  selectedCount.value = gridApi.grid?.getCheckboxRecords?.().length ?? 0;
  syncConfirm();
};

const removeSelected = () => {
  const picked = new Set(gridApi.grid.getCheckboxRecords());
  rows.value = rows.value.filter((row) => !picked.has(row));
  gridApi.grid.clearCheckboxRow();
  selectedCount.value = 0;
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
    field !== 'group_id' &&
      streamRequiredFieldChanged(row, field) &&
      gridApi.grid.updateData();
  }
};

const probeRows = async (targets: StreamCreateRow[]) => {
  probing.value = new Set([...probing.value, ...targets]);
  try {
    const data = await probeRtsp(targets.map((row) => row.url));
    for (const row of targets) {
      streamCreateApplyProbe(row, data[row.url]);
    }
  } finally {
    probing.value = new Set([...probing.value].filter((row) => !targets.includes(row)));
  }
};

const probeSelected = () => {
  probeRows(gridApi.grid.getCheckboxRecords());
};

const probeRow = (index: number) => {
  const row = rows.value[index];
  if (row) {
    probeRows([row]);
  }
};

const confirmCreate = async () => {
  const valid = markStreamRequiredInvalid(rows.value, taken.value.name, taken.value.url);
  await (valid
    ? createStreams(rows.value.map((row) => streamCreateItem(row)))
    : gridApi.grid.updateData());
  await (valid ? page.reloadStreams() : Promise.resolve());
  await (valid ? page.loadTree() : Promise.resolve());
  await (valid ? modalApi.close() : Promise.resolve());
};

const toolbarHandlers: Record<(typeof STREAM_CREATE_TOOLBAR_ACTIONS)[number]['key'], () => void> = {
  probe: probeSelected,
  remove: removeSelected,
};

const opsHandlers: Record<(typeof STREAM_CREATE_OPS)[number], (index: number) => void> = {
  probe: probeRow,
  remove: removeRow,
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
    probing.value = new Set();
    selectedCount.value = 0;
    taken.value = { name: {}, url: {} };
    syncConfirm();
    isOpen &&
      listStreamsMap(STREAM_MAP_COLUMNS).then((data) => {
        taken.value = data;
      });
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
    <div ref="wrapRef" class="flex h-full min-h-0 flex-col">
      <div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border">
      <Grid :table-data="rows">
        <template #toolbar-actions>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="action in STREAM_CREATE_TOOLBAR_ACTIONS"
              :key="action.key"
              :disabled="action.needsSelection && !selectedCount"
              type="primary"
              @click="toolbarHandlers[action.key]()"
            >
              {{ $t(`stream.${action.key}`) }}
            </Button>
          </div>
        </template>
        <template #name="{ rowIndex }">
          <Input
            allow-clear
            :bordered="false"
            :placeholder="$t('stream.namePlaceholder')"
            size="small"
            :value="rows[rowIndex]?.name"
            @update:value="(value) => updateRow(rowIndex, 'name', value)"
          />
        </template>
        <template #url="{ rowIndex }">
          <Input
            allow-clear
            :bordered="false"
            :placeholder="$t('stream.urlPlaceholder')"
            size="small"
            :value="rows[rowIndex]?.url"
            @update:value="(value) => updateRow(rowIndex, 'url', value)"
          />
        </template>
        <template #group="{ rowIndex }">
          <Select
            allow-clear
            :bordered="false"
            class="w-full [&_.ant-select-selector]:justify-center [&_.ant-select-selection-item]:pr-0! [&_.ant-select-selection-placeholder]:pr-0!"
            dropdown-class-name="[&_.ant-select-item-option-content]:text-center"
            :dropdown-style="{ zIndex: STREAM_CREATE_DROPDOWN_Z_INDEX }"
            :options="groupOptions"
            size="small"
            :value="streamCreateGroupId(rows[rowIndex]?.group_id)"
            @update:value="(value) => updateRow(rowIndex, 'group_id', value as null | string | undefined)"
          />
        </template>
        <template #width="{ row }">
          {{ row.width ?? '' }}
        </template>
        <template #height="{ row }">
          {{ row.height ?? '' }}
        </template>
        <template #fps="{ row }">
          {{ row.fps ?? '' }}
        </template>
        <template #status="{ row }">
          {{ row.status ? $t(`stream.statusLabel.${row.status}`) : '' }}
        </template>
        <template #ops="{ row, rowIndex }">
          <div class="inline-flex">
            <VbenIconButton
              v-for="key in STREAM_CREATE_OPS"
              :key="key"
              :disabled="key === 'probe' && probing.has(row)"
              :tooltip="$t(`stream.${key}`)"
              @click="opsHandlers[key](rowIndex)"
            >
              <IconifyIcon
                class="size-4"
                :class="[streamCreateOpAppearance(key, probing.has(row)).color, streamCreateOpAppearance(key, probing.has(row)).animate]"
                :icon="streamCreateOpAppearance(key, probing.has(row)).icon"
              />
            </VbenIconButton>
          </div>
        </template>
      </Grid>
      <div class="shrink-0 px-2 pb-2">
        <VbenButton class="w-full" @click="addRow">
          <Plus class="size-4" :stroke-width="3" />
        </VbenButton>
      </div>
      </div>
    </div>
  </Modal>
</template>
