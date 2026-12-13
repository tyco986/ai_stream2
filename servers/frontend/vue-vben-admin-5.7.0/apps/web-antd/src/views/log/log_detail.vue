<script lang="ts" setup>
import type { LogDetailPayload } from './log';

import { computed, ref, watch } from 'vue';

import { JsonViewer, useVbenModal } from '@vben/common-ui';

import { useWindowSize } from '@vueuse/core';
import { Input } from 'ant-design-vue';

import {
  LOG_DETAIL_MODAL_PLACEMENT,
  LOG_DETAIL_MODAL_PREFIX,
  LOG_DETAIL_MODAL_WIDTH,
  LOG_ERROR_FIELD,
} from '#/constants/log_const';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';

const LOG_DETAIL_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--log-detail-modal-left)]! top-[var(--log-detail-modal-top)]! h-[var(--log-detail-modal-height)]! max-h-none! w-[var(--log-detail-modal-width)]! max-w-none! transform-[translate(var(--log-detail-modal-tx),var(--log-detail-modal-ty))]! transition-none!';

const TextArea = Input.TextArea;

const opened = ref(false);
const field = ref('');
const payload = ref<unknown>(null);
const errorText = computed(() => (typeof payload.value === 'string' ? payload.value : ''));
const { height: windowHeight, width: windowWidth } = useWindowSize();

const syncModalFrame = () => {
  applyModalPlacement(LOG_DETAIL_MODAL_PREFIX, LOG_DETAIL_MODAL_PLACEMENT);
  applyModalSize(
    LOG_DETAIL_MODAL_PREFIX,
    modalSize(LOG_DETAIL_MODAL_WIDTH, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(LOG_DETAIL_MODAL_PREFIX);
  clearModalSize(LOG_DETAIL_MODAL_PREFIX);
};

const applyPayload = (isOpen: boolean) => {
  const data = isOpen ? modalApi.getData<LogDetailPayload>() : undefined;
  field.value = data?.field ?? '';
  payload.value = data?.value ?? null;
  modalApi.setState({ title: data?.title ?? '' });
  isOpen ? syncModalFrame() : clearModalFrame();
};

const [Modal, modalApi] = useVbenModal({
  class: LOG_DETAIL_MODAL_CLASS,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  footer: false,
  fullscreenButton: false,
  onOpenChange(isOpen) {
    opened.value = isOpen;
    applyPayload(isOpen);
  },
});

watch([windowWidth, windowHeight], () => {
  if (opened.value) {
    syncModalFrame();
  }
});
</script>

<template>
  <Modal>
    <div class="h-full min-h-0">
      <TextArea v-if="field === LOG_ERROR_FIELD" class="log-detail-text" readonly :value="errorText" />
      <div v-else class="h-full min-h-0 overflow-auto">
        <JsonViewer boxed copyable :expand-depth="3" :value="payload" />
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.log-detail-text {
  height: 100%;
  resize: none;
  font-family: Consolas, Menlo, Courier, monospace;
  font-size: 14px;
}
</style>
