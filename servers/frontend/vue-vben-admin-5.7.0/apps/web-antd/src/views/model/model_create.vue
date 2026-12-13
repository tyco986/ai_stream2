<script lang="ts" setup>
import type { ModelMap, ModelNodes, ModelTypeRecipe, ModelTypes } from '#/api/model/model';
import type { ModelCreateRow } from './model_create';
import type { ModelPageApi } from './model_page';
import type { ModelRequiredField } from './model_required';

import { computed, inject, ref, watch } from 'vue';

import { globalShareState, useVbenModal, VbenIconButton } from '@vben/common-ui';
import { IconifyIcon, Plus } from '@vben/icons';

import { useElementSize, useWindowSize } from '@vueuse/core';
import { Button } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { createModels, listModelNodes, listModelsMap, listModelTypes, uploadModel } from '#/api/model/model';
import {
  MODEL_CREATE_DROPDOWN_Z_INDEX,
  MODEL_CREATE_MODAL_PLACEMENT,
  MODEL_CREATE_MODAL_WIDTH,
  MODEL_CREATE_OPS,
  MODEL_CREATE_TOOLBAR_ACTIONS,
} from '#/constants/model_create_const';
import { MODEL_DISABLED_BUTTON_CLASS, MODEL_DISABLED_ICON_CLASS, MODEL_MAP_COLUMNS } from '#/constants/model_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import {
  modelCreateAccept,
  modelCreateApplyType,
  modelCreateColumnWidths,
  modelCreateDeviceOptions,
  modelCreateGridColumns,
  modelCreateGridOptions,
  modelCreateIds,
  modelCreateInputDisabled,
  modelCreateNodeOptions,
  modelFieldLocked,
  modelCreateItem,
  modelCreateLevelOptions,
  modelCreateModeOptions,
  modelCreateOpAppearance,
  modelCreatePrecisionOptions,
  modelCreateRow,
  modelCreateSizeOptions,
} from './model_create';
import { MODEL_PAGE } from './model_page';
import { markModelRequiredInvalid, modelRequiredFieldChanged } from './model_required';

const MODEL_CREATE_MODAL_PREFIX = 'model-create';

const MODEL_CREATE_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--model-create-modal-left)]! top-[var(--model-create-modal-top)]! h-[var(--model-create-modal-height)]! max-h-none! w-[var(--model-create-modal-width)]! max-w-none! transform-[translate(var(--model-create-modal-tx),var(--model-create-modal-ty))]! transition-none!';

const MODEL_CREATE_FILLED = [
  'batch_mode',
  'batch_size',
  'conf',
  'device',
  'iou',
  'max_det',
  'opt_level',
  'precision',
  'size',
] as const satisfies readonly ModelRequiredField[];

const FieldInput = globalShareState.getComponents().Input;
const FieldSelect = globalShareState.getComponents().Select;

const taken = ref<ModelMap>({ name: {} });
const nodes = ref<ModelNodes>({});
const types = ref<ModelTypes>({});
const opened = ref(false);
const wrapRef = ref<HTMLElement>();
const fileRef = ref<HTMLInputElement>();
const fileIndex = ref(-1);
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => modelCreateColumnWidths(width.value));
const page = inject(MODEL_PAGE) as ModelPageApi;
const selectedCount = ref(0);
const rows = ref<ModelCreateRow[]>([]);

const syncSelected = (params: { records: ModelCreateRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<ModelCreateRow>({
  class: 'min-h-0 flex-1 rounded-none',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: modelCreateGridOptions(modelCreateColumnWidths(0)),
});

const syncModalFrame = () => {
  applyModalPlacement(MODEL_CREATE_MODAL_PREFIX, MODEL_CREATE_MODAL_PLACEMENT);
  applyModalSize(
    MODEL_CREATE_MODAL_PREFIX,
    modalSize(MODEL_CREATE_MODAL_WIDTH, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(MODEL_CREATE_MODAL_PREFIX);
  clearModalSize(MODEL_CREATE_MODAL_PREFIX);
};

const syncConfirm = () => {
  modalApi.setState({ confirmDisabled: rows.value.length === 0 });
};

const addRow = () => {
  rows.value = [...rows.value, modelCreateRow()];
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

const recipeOf = (type: string) => types.value[type] as ModelTypeRecipe | undefined;

const updateRow = (
  index: number,
  field: ModelRequiredField,
  value: null | number | string | undefined,
) => {
  const row = rows.value[index];
  row && (row[field] = value === null || value === undefined ? '' : String(value));
  const changed = Boolean(row && modelRequiredFieldChanged(row, field));
  field === 'type' && row && modelCreateApplyType(row, recipeOf(row.type));
  let filledChanged = false;
  if (field === 'node' && row) {
    filledChanged = modelRequiredFieldChanged(row, 'type');
  }
  if ((field === 'type' || field === 'node') && row) {
    for (const key of MODEL_CREATE_FILLED) {
      filledChanged = modelRequiredFieldChanged(row, key) || filledChanged;
    }
  }
  (changed || filledChanged || field === 'type' || field === 'node') && gridApi.grid.updateData();
};

const pickFile = (index: number) => {
  const row = rows.value[index];
  const input = fileRef.value;
  const ready = Boolean(row?.node.trim() && row?.type.trim());
  fileIndex.value = index;
  input && ready && (input.accept = modelCreateAccept(row ? recipeOf(row.type) : undefined));
  input && ready && (input.value = '');
  ready && input?.click();
};

const chooseFile = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  const row = rows.value[fileIndex.value];
  row && file && (row.file = file);
  row && file && (row.source = file.name);
};

const confirmCreate = async () => {
  const valid = markModelRequiredInvalid(rows.value, taken.value.name);
  const created = valid ? await createModels(rows.value.map((row) => modelCreateItem(row))) : undefined;
  const ids = modelCreateIds(created?.updated_rows ?? []);
  const tasks = created
    ? rows.value.flatMap((row) => {
        const id = ids[row.name.trim()];
        const pending = row.file && id ? uploadModel(id, row.file) : undefined;
        return pending ? [pending] : [];
      })
    : [];
  await Promise.all(tasks);
  await (valid ? page.reloadModels() : gridApi.grid.updateData());
  await (valid ? modalApi.close() : Promise.resolve());
};

const toolbarHandlers: Record<(typeof MODEL_CREATE_TOOLBAR_ACTIONS)[number]['key'], () => void> = {
  remove: removeSelected,
};

const [Modal, modalApi] = useVbenModal({
  class: MODEL_CREATE_MODAL_CLASS,
  confirmDisabled: true,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  fullscreenButton: false,
  onConfirm() {
    confirmCreate();
  },
  onOpenChange(isOpen) {
    opened.value = isOpen;
    rows.value = [];
    fileIndex.value = -1;
    selectedCount.value = 0;
    taken.value = { name: {} };
    nodes.value = {};
    types.value = {};
    syncConfirm();
    isOpen &&
      listModelsMap(MODEL_MAP_COLUMNS).then((data) => {
        taken.value = data;
      });
    isOpen &&
      listModelTypes().then((data) => {
        types.value = data;
      });
    isOpen &&
      listModelNodes().then((data) => {
        nodes.value = data;
      });
    isOpen ? syncModalFrame() : clearModalFrame();
  },
  title: $t('model.create'),
});

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: modelCreateGridColumns(value) });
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
      <input ref="fileRef" class="hidden" type="file" @change="chooseFile" />
      <div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border">
        <Grid :table-data="rows">
          <template #toolbar-actions>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="action in MODEL_CREATE_TOOLBAR_ACTIONS"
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
          <template #name="{ rowIndex }">
            <FieldInput
              allow-clear
              :bordered="false"
              size="small"
              :value="rows[rowIndex]?.name"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'name', value)"
            />
          </template>
          <template #node="{ rowIndex }">
            <FieldSelect
              allow-clear
              :bordered="false"
              class="w-full"
              :dropdown-style="{ zIndex: MODEL_CREATE_DROPDOWN_Z_INDEX }"
              :options="modelCreateNodeOptions(nodes)"
              size="small"
              :value="rows[rowIndex]?.node || undefined"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'node', value)"
            />
          </template>
          <template #type="{ rowIndex }">
            <FieldSelect
              allow-clear
              :bordered="false"
              class="w-full"
              :disabled="!rows[rowIndex]?.node?.trim()"
              :dropdown-style="{ zIndex: MODEL_CREATE_DROPDOWN_Z_INDEX }"
              :options="Object.keys(types).map((value) => ({ label: value, value }))"
              size="small"
              :value="rows[rowIndex]?.type || undefined"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'type', value)"
            />
          </template>
          <template #source="{ row }">
            {{ row.source }}
          </template>
          <template #batchSize="{ rowIndex }">
            <FieldInput
              allow-clear
              :bordered="false"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type)"
              size="small"
              :value="rows[rowIndex]?.batch_size"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'batch_size', value)"
            />
          </template>
          <template #batchMode="{ rowIndex }">
            <FieldSelect
              :bordered="false"
              class="w-full"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type)"
              :dropdown-style="{ zIndex: MODEL_CREATE_DROPDOWN_Z_INDEX }"
              :options="modelCreateModeOptions(recipeOf(rows[rowIndex]?.type ?? ''))"
              size="small"
              :value="rows[rowIndex]?.batch_mode || undefined"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'batch_mode', value)"
            />
          </template>
          <template #size="{ rowIndex }">
            <FieldSelect
              :bordered="false"
              class="w-full"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type, rows[rowIndex]?.size)"
              :dropdown-style="{ zIndex: MODEL_CREATE_DROPDOWN_Z_INDEX }"
              :options="modelCreateSizeOptions(recipeOf(rows[rowIndex]?.type ?? ''))"
              size="small"
              :value="modelFieldLocked(rows[rowIndex]?.size) ? undefined : rows[rowIndex]?.size || undefined"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'size', value)"
            />
          </template>
          <template #precision="{ rowIndex }">
            <FieldSelect
              :bordered="false"
              class="w-full"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type)"
              :dropdown-style="{ zIndex: MODEL_CREATE_DROPDOWN_Z_INDEX }"
              :options="modelCreatePrecisionOptions(recipeOf(rows[rowIndex]?.type ?? ''))"
              size="small"
              :value="rows[rowIndex]?.precision || undefined"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'precision', value)"
            />
          </template>
          <template #optLevel="{ rowIndex }">
            <FieldSelect
              :bordered="false"
              class="w-full"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type)"
              :dropdown-style="{ zIndex: MODEL_CREATE_DROPDOWN_Z_INDEX }"
              :options="modelCreateLevelOptions(recipeOf(rows[rowIndex]?.type ?? ''))"
              size="small"
              :value="rows[rowIndex]?.opt_level || undefined"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'opt_level', value)"
            />
          </template>
          <template #device="{ rowIndex }">
            <FieldSelect
              :bordered="false"
              class="w-full"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type)"
              :dropdown-style="{ zIndex: MODEL_CREATE_DROPDOWN_Z_INDEX }"
              :options="modelCreateDeviceOptions()"
              size="small"
              :value="rows[rowIndex]?.device || undefined"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'device', value)"
            />
          </template>
          <template #maxDet="{ rowIndex }">
            <FieldInput
              allow-clear
              :bordered="false"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type, rows[rowIndex]?.max_det)"
              size="small"
              :value="modelFieldLocked(rows[rowIndex]?.max_det) ? '' : rows[rowIndex]?.max_det"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'max_det', value)"
            />
          </template>
          <template #conf="{ rowIndex }">
            <FieldInput
              allow-clear
              :bordered="false"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type, rows[rowIndex]?.conf)"
              size="small"
              :value="modelFieldLocked(rows[rowIndex]?.conf) ? '' : rows[rowIndex]?.conf"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'conf', value)"
            />
          </template>
          <template #iou="{ rowIndex }">
            <FieldInput
              allow-clear
              :bordered="false"
              :disabled="modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type, rows[rowIndex]?.iou)"
              size="small"
              :value="modelFieldLocked(rows[rowIndex]?.iou) ? '' : rows[rowIndex]?.iou"
              @update:value="(value: null | string | undefined) => updateRow(rowIndex, 'iou', value)"
            />
          </template>
          <template #ops="{ row, rowIndex }">
            <div class="inline-flex">
              <VbenIconButton
                v-for="key in MODEL_CREATE_OPS"
                :key="key"
                :class="key === 'upload' && modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type) ? MODEL_DISABLED_ICON_CLASS : ''"
                :disabled="key === 'upload' && modelCreateInputDisabled(rows[rowIndex]?.node, rows[rowIndex]?.type)"
                :tooltip="$t(`model.${key}`)"
                @click="key === 'upload' ? pickFile(rowIndex) : removeRow(rowIndex)"
              >
                <IconifyIcon
                  class="size-4"
                  :class="[modelCreateOpAppearance(key, Boolean(row.file)).color, modelCreateOpAppearance(key, Boolean(row.file)).animate]"
                  :icon="modelCreateOpAppearance(key, Boolean(row.file)).icon"
                />
              </VbenIconButton>
            </div>
          </template>
        </Grid>
        <div class="shrink-0 px-2 pb-2">
          <Button class="w-full" type="primary" @click="addRow">
            <Plus class="size-4" :stroke-width="3" />
          </Button>
        </div>
      </div>
    </div>
  </Modal>
</template>
