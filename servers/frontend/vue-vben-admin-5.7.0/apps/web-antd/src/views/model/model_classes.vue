<script lang="ts" setup>
import type { ModelClassRow } from './model_create';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { MODEL_CLASSES_MODAL_CLASS } from '#/constants/model_const';
import { $t } from '#/locales';

import { modelClassGridOptions, modelClassRows } from './model_create';

const rows = ref<ModelClassRow[]>([]);

const [Grid, gridApi] = useVbenVxeGrid<ModelClassRow>({
  gridOptions: modelClassGridOptions(),
});

const [Modal, modalApi] = useVbenModal({
  class: MODEL_CLASSES_MODAL_CLASS,
  footer: false,
  fullscreenButton: false,
  onOpenChange(isOpen) {
    const data = modalApi.getData<{ classes?: null | string[] }>();
    rows.value = isOpen ? modelClassRows(data.classes) : [];
    gridApi.grid?.loadData?.(rows.value);
  },
  title: $t('model.classes'),
});
</script>

<template>
  <Modal>
    <Grid :table-data="rows" />
  </Modal>
</template>
