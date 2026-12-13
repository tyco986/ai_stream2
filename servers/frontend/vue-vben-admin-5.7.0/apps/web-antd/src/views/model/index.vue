<script lang="ts" setup>
import type { ModelOpKey, ModelRow } from './columns';

import { computed, onUnmounted, provide, ref, watch } from 'vue';

import { Page, useVbenModal, VbenIconButton } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';
import { formatDateTime } from '@vben/utils';

import { useElementSize } from '@vueuse/core';
import { Button } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  buildModel,
  deleteModel,
  getModelStatus,
  listModels,
  removeModels,
  uploadModel,
} from '#/api/model/model';
import {
  MODEL_DISABLED_BUTTON_CLASS,
  MODEL_DISABLED_ICON_CLASS,
  MODEL_OPS,
  MODEL_PAGE_SIZE,
  MODEL_STATUS_INTERVAL,
  MODEL_TOOLBAR_ACTIONS,
} from '#/constants/model_const';
import { $t } from '#/locales';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import {
  modelColumnWidths,
  modelGridColumns,
  modelGridOptions,
  modelLabel,
  modelOpAppearance,
  modelOpState,
} from './columns';
import ModelClassesModal from './model_classes.vue';
import ModelCreateModal from './model_create.vue';
import { modelSearchSchema } from './model_create';
import { MODEL_PAGE } from './model_page';

const wrapRef = ref<HTMLElement>();
const fileRef = ref<HTMLInputElement>();
const keyword = ref('');
const uploadId = ref('');
const selectedCount = ref(0);
const pending = ref(new Set<string>());
const statusTimers = new Map<string, number>();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => modelColumnWidths(width.value));

const pendingKey = (key: string, id: string) => `${key}:${id}`;

const markPending = (key: string, id: string, on: boolean) => {
  const next = new Set(pending.value);
  const token = pendingKey(key, id);
  on ? next.add(token) : next.delete(token);
  pending.value = next;
};

const stopStatus = (id: string) => {
  const timer = statusTimers.get(id);
  timer !== undefined && window.clearTimeout(timer);
  statusTimers.delete(id);
};

const scheduleStatus = (id: string) => {
  const exists = statusTimers.has(id);
  exists || statusTimers.set(id, window.setTimeout(() => {
    pullStatus(id);
  }, MODEL_STATUS_INTERVAL));
};

const pullStatus = async (id: string) => {
  stopStatus(id);
  const data = await getModelStatus(id);
  await (data.status === 'built' ? reloadModels() : Promise.resolve());
  data.status === 'building' ? scheduleStatus(id) : stopStatus(id);
};

const syncSelected = (params: { records: ModelRow[] }) => {
  selectedCount.value = params.records.length;
};

const queryModels = async ({
  page,
}: {
  page: { currentPage: number; pageSize: number };
}) => {
  const data = await listModels({
    page: page.currentPage,
    page_size: page.pageSize || MODEL_PAGE_SIZE,
    ...(keyword.value ? { search: keyword.value } : {}),
  });
  for (const row of data.items) {
    row.status === 'building' && scheduleStatus(row.id);
  }
  return data;
};

const [Grid, gridApi] = useVbenVxeGrid<ModelRow>({
  class: 'border',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: modelGridOptions(modelColumnWidths(0), queryModels),
});

const reloadModels = async () => {
  await gridApi.reload();
  selectedCount.value = gridApi.grid?.getCheckboxRecords?.().length ?? 0;
};

const applySearch = (values: Record<string, unknown>) => {
  const next = typeof values.search === 'string' ? values.search : '';
  const changed = next !== keyword.value;
  keyword.value = next;
  changed && reloadModels();
};

const [SearchForm] = useVbenForm({
  commonConfig: { formItemClass: 'pb-0', hideLabel: true },
  compact: true,
  handleValuesChange: applySearch,
  layout: 'inline',
  schema: modelSearchSchema(),
  showDefaultActions: false,
  wrapperClass: 'flex-row flex-nowrap items-center',
});

const [CreateModal, createModalApi] = useVbenModal({
  connectedComponent: ModelCreateModal,
});

const [ClassesModal, classesModalApi] = useVbenModal({
  connectedComponent: ModelClassesModal,
});

provide(MODEL_PAGE, { reloadModels });

const runBuild = async (id: string) => {
  markPending('build', id, true);
  scheduleStatus(id);
  try {
    await buildModel(id);
    await reloadModels();
  } finally {
    markPending('build', id, false);
    stopStatus(id);
  }
};

const runUpload = async (id: string, file: File) => {
  markPending('upload', id, true);
  try {
    await uploadModel(id, file);
    await reloadModels();
  } finally {
    markPending('upload', id, false);
  }
};

const removeSelected = async () => {
  await removeModels(gridApi.grid.getCheckboxRecords().map((row) => row.id));
  await reloadModels();
};

const toolbarHandlers: Record<(typeof MODEL_TOOLBAR_ACTIONS)[number]['key'], () => void> = {
  create: () => createModalApi.open(),
  remove: () => {
    removeSelected();
  },
};

const pickUpload = (row: ModelRow) => {
  const input = fileRef.value;
  uploadId.value = row.id;
  input && (input.value = '');
  input?.click();
};

const chooseUpload = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  const id = uploadId.value;
  file && id && runUpload(id, file);
};

const opsHandlers: Record<ModelOpKey, (row: ModelRow) => void> = {
  build: (row) => {
    runBuild(row.id);
  },
  remove: (row) => {
    deleteModel(row.id).then(() => reloadModels());
  },
  upload: (row) => pickUpload(row),
};

const openClasses = (row: ModelRow) => {
  classesModalApi.setData({ classes: row.classes }).open();
};

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: modelGridColumns(value) });
});

onUnmounted(() => {
  for (const id of [...statusTimers.keys()]) {
    stopStatus(id);
  }
});
</script>

<template>
  <Page auto-content-height>
    <CreateModal />
    <ClassesModal />
    <input ref="fileRef" class="hidden" type="file" @change="chooseUpload" />
    <div ref="wrapRef" class="h-full">
      <Grid>
        <template #toolbar-actions>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="action in MODEL_TOOLBAR_ACTIONS"
              :key="action.key"
              :class="MODEL_DISABLED_BUTTON_CLASS"
              :disabled="action.needsSelection && !selectedCount"
              type="primary"
              @click="toolbarHandlers[action.key]()"
            >
              {{ $t(`model.${action.key}`) }}
            </Button>
          </div>
        </template>
        <template #toolbar-tools>
          <SearchForm />
        </template>
        <template #classes="{ row }">
          <button class="text-primary" type="button" @click="openClasses(row)">
            {{ row.num_class ?? '' }}
          </button>
        </template>
        <template #batchMode="{ row }">
          {{ modelLabel(row.batch_mode) }}
        </template>
        <template #status="{ row }">
          {{ modelLabel(row.status) }}
        </template>
        <template #builtAt="{ row }">
          {{ formatDateTime(row.built_at ?? undefined) }}
        </template>
        <template #ops="{ row }">
          <div class="inline-flex">
            <VbenIconButton
              v-for="key in MODEL_OPS"
              :key="key"
              :class="MODEL_DISABLED_ICON_CLASS"
              :disabled="modelOpState(row, key, pending.has(pendingKey(key, row.id))) === 'loading'"
              :tooltip="$t(`model.${key}`)"
              @click="opsHandlers[key](row)"
            >
              <IconifyIcon
                class="size-4"
                :class="[
                  modelOpAppearance(row, key, pending.has(pendingKey(key, row.id))).color,
                  modelOpAppearance(row, key, pending.has(pendingKey(key, row.id))).animate,
                ]"
                :icon="modelOpAppearance(row, key, pending.has(pendingKey(key, row.id))).icon"
              />
            </VbenIconButton>
          </div>
        </template>
      </Grid>
    </div>
  </Page>
</template>
