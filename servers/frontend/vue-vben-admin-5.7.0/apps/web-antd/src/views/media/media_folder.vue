<script lang="ts" setup>
import type { MediaFolderRow } from './media';
import type { MediaFolderPayload } from './media_folder';
import type { MediaPageApi } from './media_page';

import { computed, inject, nextTick, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { formatDateTime } from '@vben/utils';

import { useElementSize, useWindowSize } from '@vueuse/core';
import { Button } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { downloadMediaFolders, removeMediaFolders } from '#/api/media/media';
import { MEDIA_DISABLED_BUTTON_CLASS, MEDIA_ZIP_NAME } from '#/constants/media_const';
import {
  MEDIA_FOLDER_CONFIRM_KEYS,
  MEDIA_FOLDER_TITLE_KEYS,
  MEDIA_REMOVE_FOLDER_MODAL_PLACEMENT,
  MEDIA_REMOVE_FOLDER_MODAL_SIZE,
  MEDIA_REMOVE_FOLDER_PREFIX,
} from '#/constants/media_remove_folder_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import { mediaReportFailed, saveMediaBlob } from './media';
import {
  mediaFolderColumnWidths,
  mediaFolderGridColumns,
  mediaFolderGridOptions,
} from './media_folder';
import { MEDIA_PAGE } from './media_page';

const MEDIA_FOLDER_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--media-remove-folder-modal-left)]! top-[var(--media-remove-folder-modal-top)]! h-[var(--media-remove-folder-modal-height)]! max-h-none! w-[var(--media-remove-folder-modal-width)]! max-w-none! transform-[translate(var(--media-remove-folder-modal-tx),var(--media-remove-folder-modal-ty))]! transition-none!';

const page = inject(MEDIA_PAGE) as MediaPageApi;
const opened = ref(false);
const confirming = ref(false);
const selectedCount = ref(0);
const mode = ref<MediaFolderPayload['mode']>('download');
const rows = ref<MediaFolderRow[]>([]);
const wrapRef = ref<HTMLElement>();
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => mediaFolderColumnWidths(width.value));

const syncSelected = (params: { records: MediaFolderRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<MediaFolderRow>({
  class: 'min-h-0 flex-1',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: mediaFolderGridOptions(mediaFolderColumnWidths(0)),
});

const syncModalFrame = () => {
  applyModalPlacement(MEDIA_REMOVE_FOLDER_PREFIX, MEDIA_REMOVE_FOLDER_MODAL_PLACEMENT);
  applyModalSize(
    MEDIA_REMOVE_FOLDER_PREFIX,
    modalSize(MEDIA_REMOVE_FOLDER_MODAL_SIZE, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(MEDIA_REMOVE_FOLDER_PREFIX);
  clearModalSize(MEDIA_REMOVE_FOLDER_PREFIX);
};

const selectedPaths = () => gridApi.grid.getCheckboxRecords().map((row) => row.path);

const downloadFolders = async () => {
  saveMediaBlob(await downloadMediaFolders(selectedPaths()), MEDIA_ZIP_NAME);
};

const removeFolders = async () => {
  mediaReportFailed(await removeMediaFolders(selectedPaths()));
  await page.reloadMedia();
};

const confirmFolder = async () => {
  confirming.value = true;
  try {
    await (mode.value === 'remove' ? removeFolders() : downloadFolders());
    await modalApi.close();
  } finally {
    confirming.value = false;
  }
};

const [Modal, modalApi] = useVbenModal({
  class: MEDIA_FOLDER_MODAL_CLASS,
  confirmDisabled: true,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  fullscreenButton: false,
  onConfirm() {
    confirmFolder();
  },
  onOpenChange(isOpen) {
    const data = isOpen ? modalApi.getData<MediaFolderPayload>() : undefined;
    opened.value = isOpen;
    mode.value = data?.mode ?? 'download';
    rows.value = data?.rows ?? [];
    selectedCount.value = 0;
    modalApi.setState({ title: $t(MEDIA_FOLDER_TITLE_KEYS[mode.value]) });
    isOpen ? syncModalFrame() : clearModalFrame();
  },
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: mediaFolderGridColumns(value) });
});

watch(rows, async () => {
  await nextTick();
  gridApi.grid?.clearCheckboxRow?.();
});

watch([windowWidth, windowHeight], () => {
  opened.value && syncModalFrame();
});
</script>

<template>
  <Modal>
    <div ref="wrapRef" class="flex h-full min-h-0 flex-col">
      <Grid :table-data="rows">
        <template #updatedAt="{ row }">
          {{ formatDateTime(row.updated_at ?? undefined) }}
        </template>
      </Grid>
    </div>
    <template #footer>
      <Button @click="modalApi.close()">
        {{ $t('media.cancel') }}
      </Button>
      <Button
        :class="MEDIA_DISABLED_BUTTON_CLASS"
        :disabled="selectedCount === 0"
        :loading="confirming"
        type="primary"
        @click="confirmFolder"
      >
        {{ $t(MEDIA_FOLDER_CONFIRM_KEYS[mode], { n: selectedCount }) }}
      </Button>
    </template>
  </Modal>
</template>
