<script lang="ts" setup>
import type { MediaRow } from './media';
import type { MediaPreviewPayload } from './media_ops_preview';

import { computed, ref, watch } from 'vue';

import { useVbenModal, VbenIconButton } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';
import { formatDateTime } from '@vben/utils';

import { useElementSize, useWindowSize } from '@vueuse/core';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { downloadMediaContent } from '#/api/media/media';
import { MEDIA_DISABLED_ICON_CLASS, MEDIA_VIDEO_TYPE } from '#/constants/media_const';
import {
  MEDIA_OPS_PREVIEW_MODAL_PLACEMENT,
  MEDIA_OPS_PREVIEW_MODAL_SIZE,
  MEDIA_OPS_PREVIEW_NAV_ICONS,
  MEDIA_OPS_PREVIEW_PREFIX,
} from '#/constants/media_ops_preview_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import { mediaBlobType, mediaFolderName } from './media';
import {
  mediaPreviewColumnWidths,
  mediaPreviewGridColumns,
  mediaPreviewGridOptions,
} from './media_ops_preview';

const MEDIA_PREVIEW_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--media-ops-preview-modal-left)]! top-[var(--media-ops-preview-modal-top)]! h-[var(--media-ops-preview-modal-height)]! max-h-none! w-[var(--media-ops-preview-modal-width)]! max-w-none! transform-[translate(var(--media-ops-preview-modal-tx),var(--media-ops-preview-modal-ty))]! transition-none!';

const opened = ref(false);
const index = ref(0);
const rows = ref<MediaRow[]>([]);
const url = ref('');
const token = ref(0);
const wrapRef = ref<HTMLElement>();
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => mediaPreviewColumnWidths(width.value));
const current = computed(() => rows.value[index.value]);
const previewRows = computed(() => (current.value ? [current.value] : []));

const [Grid, gridApi] = useVbenVxeGrid<MediaRow>({
  gridOptions: mediaPreviewGridOptions(mediaPreviewColumnWidths(0)),
});

const syncModalFrame = () => {
  applyModalPlacement(MEDIA_OPS_PREVIEW_PREFIX, MEDIA_OPS_PREVIEW_MODAL_PLACEMENT);
  applyModalSize(
    MEDIA_OPS_PREVIEW_PREFIX,
    modalSize(MEDIA_OPS_PREVIEW_MODAL_SIZE, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(MEDIA_OPS_PREVIEW_PREFIX);
  clearModalSize(MEDIA_OPS_PREVIEW_PREFIX);
};

const clearPreview = () => {
  url.value && URL.revokeObjectURL(url.value);
  url.value = '';
  clearModalFrame();
};

const showCurrent = async () => {
  const currentToken = token.value + 1;
  const row = rows.value[index.value];
  token.value = currentToken;
  const response = row ? await downloadMediaContent(row.id) : undefined;
  const blob = response && row ? new Blob([response.data], { type: mediaBlobType(row.type) }) : undefined;
  const applied = currentToken === token.value && blob;
  applied && url.value && URL.revokeObjectURL(url.value);
  url.value = applied && blob ? URL.createObjectURL(blob) : url.value;
};

const step = (delta: number) => {
  const next = index.value + delta;
  const allowed = next >= 0 && next < rows.value.length;
  index.value = allowed ? next : index.value;
  allowed && showCurrent();
};

const [Modal, modalApi] = useVbenModal({
  class: MEDIA_PREVIEW_MODAL_CLASS,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  footer: false,
  fullscreenButton: false,
  onOpenChange(isOpen) {
    const data = isOpen ? modalApi.getData<MediaPreviewPayload>() : undefined;
    opened.value = isOpen;
    rows.value = data?.rows ?? [];
    index.value = data?.index ?? 0;
    modalApi.setState({ title: $t('media.preview') });
    isOpen ? syncModalFrame() : clearPreview();
    isOpen && showCurrent();
  },
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: mediaPreviewGridColumns(value) });
});

watch([windowWidth, windowHeight], () => {
  opened.value && syncModalFrame();
});
</script>

<template>
  <Modal>
    <div class="flex h-full min-h-0 flex-col gap-3">
      <div ref="wrapRef" class="shrink-0">
        <Grid :table-data="previewRows">
          <template #updatedAt="{ row }">
            {{ formatDateTime(row.updated_at ?? undefined) }}
          </template>
          <template #folder="{ row }">
            {{ mediaFolderName(row.folder) }}
          </template>
        </Grid>
      </div>
      <div class="relative min-h-0 flex-1">
        <img
          v-if="current?.type !== MEDIA_VIDEO_TYPE && url"
          class="h-full w-full object-contain"
          :src="url"
        />
        <video
          v-else-if="url"
          :key="current?.id"
          class="h-full w-full object-contain"
          controls
          :src="url"
        ></video>
        <VbenIconButton
          class="absolute top-1/2 left-2 z-10 -translate-y-1/2"
          :class="MEDIA_DISABLED_ICON_CLASS"
          :disabled="index === 0"
          :tooltip="$t('media.previous')"
          @click="step(-1)"
        >
          <IconifyIcon class="size-5" :icon="MEDIA_OPS_PREVIEW_NAV_ICONS.previous" />
        </VbenIconButton>
        <VbenIconButton
          class="absolute top-1/2 right-2 z-10 -translate-y-1/2"
          :class="MEDIA_DISABLED_ICON_CLASS"
          :disabled="index >= rows.length - 1"
          :tooltip="$t('media.next')"
          @click="step(1)"
        >
          <IconifyIcon class="size-5" :icon="MEDIA_OPS_PREVIEW_NAV_ICONS.next" />
        </VbenIconButton>
      </div>
    </div>
  </Modal>
</template>
