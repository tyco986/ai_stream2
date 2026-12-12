<script lang="ts" setup>
import type { PreviewPageApi } from './preview_page';

import { inject, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useWindowSize } from '@vueuse/core';

import { useVbenForm } from '#/adapter/form';
import {
  PREVIEW_SAVE_MODAL_PLACEMENT,
  PREVIEW_SAVE_MODAL_SIZE,
  PREVIEW_SAVE_PREFIX,
} from '#/constants/preview_save_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement, modalPlacementClass } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize, modalSizeClass } from '#/utils/modalPlacement/modalSize';

import { PREVIEW_PAGE } from './preview_page';
import { previewSaveSchema } from './preview_save';

const PREVIEW_SAVE_MODAL_CLASS = `${modalPlacementClass(PREVIEW_SAVE_PREFIX)} ${modalSizeClass(PREVIEW_SAVE_PREFIX)} transition-none!`;

const page = inject(PREVIEW_PAGE) as PreviewPageApi;
const opened = ref(false);
const { height: windowHeight, width: windowWidth } = useWindowSize();

const [Form, formApi] = useVbenForm({
  schema: previewSaveSchema(),
  showDefaultActions: false,
});

const syncModalFrame = () => {
  applyModalPlacement(PREVIEW_SAVE_PREFIX, PREVIEW_SAVE_MODAL_PLACEMENT);
  applyModalSize(
    PREVIEW_SAVE_PREFIX,
    modalSize(PREVIEW_SAVE_MODAL_SIZE, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(PREVIEW_SAVE_PREFIX);
  clearModalSize(PREVIEW_SAVE_PREFIX);
};

const confirm = async () => {
  const result = await formApi.validate();
  const values = result.valid ? await formApi.getValues<{ name: string }>() : undefined;
  const name = values?.name.trim() ?? '';
  name && (await page.saveAs(name));
  name && modalApi.close();
};

const [Modal, modalApi] = useVbenModal({
  class: PREVIEW_SAVE_MODAL_CLASS,
  fullscreenButton: false,
  onConfirm: confirm,
  onOpenChange(isOpen) {
    opened.value = isOpen;
    modalApi.setState({ title: $t('preview.saveAs') });
    isOpen ? syncModalFrame() : clearModalFrame();
  },
  onOpened() {
    const data = modalApi.getData<{ name: string }>();
    formApi.setValues({ name: data?.name ?? '' });
  },
});

watch([windowWidth, windowHeight], () => {
  opened.value && syncModalFrame();
});
</script>

<template>
  <Modal>
    <Form />
  </Modal>
</template>
