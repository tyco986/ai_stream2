<script lang="ts" setup>
import type { PreviewDraft, PreviewNode, PreviewPreset, PreviewStreamNode } from '#/api/preview/preview';
import type { PreviewLayout, PreviewSlotKey, PreviewSlotMap } from './preview_slot';

import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';

import { ColPage, useVbenModal, VbenIconButton, VbenSelect } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { useFullscreen } from '@vueuse/core';

import {
  createPreset,
  getActivePreset,
  getPreset,
  getPresetMap,
  getPreviewTree,
  updatePreset,
} from '#/api/preview/preview';
import { PREVIEW_MODE } from '#/constants/preview_const';
import {
  PREVIEW_GRID_CLASS,
  PREVIEW_LAYOUTS,
  PREVIEW_LAYOUT_DEFAULT,
  PREVIEW_LAYOUT_SELECT_CLASS,
  PREVIEW_PRESET_SELECT_CLASS,
  PREVIEW_SLOT_KEYS,
  PREVIEW_STAGE_CLASS,
  PREVIEW_STAGE_WRAP_CLASS,
  PREVIEW_TOOLBAR_ACTIONS,
  PREVIEW_TOOLBAR_ACTIONS_CLASS,
  PREVIEW_TOOLBAR_CLASS,
} from '#/constants/preview_slot_const';
import { PREVIEW_TREE_PANEL } from '#/constants/preview_tree_const';
import { $t } from '#/locales';

import PreviewCell from './preview_cell.vue';
import { PREVIEW_PAGE } from './preview_page';
import { PREVIEW_PLAYERS, PreviewPlayers } from './preview_players';
import PreviewSaveModal from './preview_save.vue';
import {
  previewDirty,
  previewDraftSlots,
  previewEmptySlots,
  previewFitLayout,
  previewLayout,
  previewLayoutSide,
  previewPicked,
  previewPlace,
  previewPresetLabel,
  previewSlotsFromPreset,
  previewVisibleKeys,
} from './preview_slot';
import PreviewTree from './preview_tree.vue';
import { previewTreeStream } from './preview_tree';

const players = new PreviewPlayers();
const tree = ref<PreviewNode[]>([]);
const slots = ref<PreviewSlotMap>(previewEmptySlots());
const names = ref<Record<string, string>>({});
const layoutValue = ref<PreviewLayout>(PREVIEW_LAYOUT_DEFAULT);
const picked = ref<null | PreviewSlotKey>(null);
const presetId = ref('');
const presetName = ref('');
const savedLayout = ref<PreviewLayout>(PREVIEW_LAYOUT_DEFAULT);
const savedSlots = ref<PreviewSlotMap>(previewEmptySlots());
const presetMap = ref<Record<string, string>>({});
const gridRef = ref<HTMLElement>();
const { isFullscreen, toggle } = useFullscreen(gridRef);

const visibleKeys = computed(() => previewVisibleKeys(layoutValue.value));
const gridStyle = computed(() => {
  const side = previewLayoutSide(layoutValue.value);
  const style = {
    gridTemplateColumns: `repeat(${side}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${side}, minmax(0, 1fr))`,
  };
  return style;
});
const liveIds = computed(() =>
  PREVIEW_SLOT_KEYS.flatMap((key) => {
    const id = slots.value[key];
    return id ? [id] : [];
  }),
);
const layoutOptions = PREVIEW_LAYOUTS.map((item) => ({ label: item, value: item }));
const dirty = computed(() =>
  previewDirty(layoutValue.value, slots.value, savedLayout.value, savedSlots.value),
);
const presetOptions = computed(() =>
  Object.entries(presetMap.value).map(([label, value]) => ({
    label: previewPresetLabel(label, value === presetId.value && dirty.value),
    value,
  })),
);

const [SaveModal, saveModalApi] = useVbenModal({
  connectedComponent: PreviewSaveModal,
});

const show = (data: PreviewPreset) => {
  const next = previewSlotsFromPreset(data.slots);
  const layout = previewLayout(data.layout);
  const fitted = previewFitLayout(next.slots, layout);
  names.value = next.names;
  slots.value = fitted;
  savedSlots.value = { ...fitted };
  savedLayout.value = layout;
  layoutValue.value = layout;
  picked.value = null;
  presetId.value = data.id;
  presetName.value = data.name;
};

const draft = (name: string): PreviewDraft => ({
  active: true,
  layout: layoutValue.value,
  mode: PREVIEW_MODE,
  name,
  slots: previewDraftSlots(slots.value, layoutValue.value),
});

const save = async () => {
  const data = presetId.value ? await updatePreset(presetId.value, draft(presetName.value)) : undefined;
  data && show(data);
};

const saveAs = async (name: string) => {
  const data = await createPreset(draft(name));
  presetMap.value = (await getPresetMap()).name;
  show(data);
};

const clean = () => {
  slots.value = previewEmptySlots();
  picked.value = null;
};

const toggleStage = () => {
  void toggle();
};

const openSaveAs = () => {
  saveModalApi.setData({ name: presetName.value }).open();
};

const toolbar = {
  clean,
  fullscreen: toggleStage,
  save,
  saveAs: openSaveAs,
};

const onLayout = (value?: string) => {
  const layout = previewLayout(value ?? layoutValue.value);
  layoutValue.value = layout;
  slots.value = previewFitLayout(slots.value, layout);
  picked.value = previewPicked(picked.value, layout);
};

const onPreset = async (value?: string) => {
  const id = value ?? '';
  const changed = Boolean(id) && id !== presetId.value;
  changed && show(await getPreset(id));
};

const place = (stream: PreviewStreamNode) => {
  slots.value = previewPlace(slots.value, layoutValue.value, picked.value, stream.id);
  names.value = { ...names.value, [stream.id]: stream.name };
};

const onSelect = (item: { value: PreviewNode }) => {
  const stream = previewTreeStream(item.value);
  stream && place(stream);
};

const pick = (key: PreviewSlotKey) => {
  picked.value = picked.value === key ? null : key;
};

const clearSlot = (key: PreviewSlotKey) => {
  slots.value = { ...slots.value, [key]: null };
};

const refresh = (key: PreviewSlotKey) => {
  const id = slots.value[key];
  id && players.refresh(id);
};

const slotName = (key: PreviewSlotKey) => names.value[slots.value[key] ?? ''] ?? '';

const boot = async () => {
  const [root, active, map] = await Promise.all([
    getPreviewTree(),
    getActivePreset(),
    getPresetMap(),
  ]);
  tree.value = [root];
  presetMap.value = map.name;
  show(active);
};

provide(PREVIEW_PAGE, { saveAs });
provide(PREVIEW_PLAYERS, players);

watch(liveIds, (ids) => players.retain(ids));
watch(isFullscreen, (value) => {
  value && (picked.value = null);
});

onMounted(boot);
onBeforeUnmount(() => players.retain([]));
</script>

<template>
  <ColPage
    auto-content-height
    content-class="h-full min-h-0"
    :left-max-width="PREVIEW_TREE_PANEL.leftMaxWidth"
    :left-min-width="PREVIEW_TREE_PANEL.leftMinWidth"
    :left-width="PREVIEW_TREE_PANEL.leftWidth"
    resizable
    :right-width="PREVIEW_TREE_PANEL.rightWidth"
  >
    <template #left>
      <PreviewTree :bound-ids="liveIds" :tree-data="tree" @select="onSelect" />
    </template>
    <SaveModal />
    <div :class="PREVIEW_STAGE_WRAP_CLASS">
      <div :class="PREVIEW_STAGE_CLASS">
        <div :class="PREVIEW_TOOLBAR_CLASS">
          <div :class="PREVIEW_LAYOUT_SELECT_CLASS">
            <VbenSelect
              :model-value="layoutValue"
              :options="layoutOptions"
              :placeholder="$t('preview.layouts')"
              @update:model-value="onLayout"
            />
          </div>
          <div :class="PREVIEW_PRESET_SELECT_CLASS">
            <VbenSelect
              :key="`${presetId}:${dirty}`"
              :model-value="presetId"
              :options="presetOptions"
              :placeholder="$t('preview.presets')"
              @update:model-value="onPreset"
            />
          </div>
          <div :class="PREVIEW_TOOLBAR_ACTIONS_CLASS">
            <VbenIconButton
              v-for="action in PREVIEW_TOOLBAR_ACTIONS"
              :key="action.key"
              :disabled="(action.key === 'save' || action.key === 'saveAs') && !presetId"
              :tooltip="$t(`preview.${action.key}`)"
              @click="toolbar[action.key]()"
            >
              <IconifyIcon class="size-4" :icon="action.icon" />
            </VbenIconButton>
          </div>
        </div>
        <div ref="gridRef" :class="PREVIEW_GRID_CLASS" :style="gridStyle">
          <PreviewCell
            v-for="key in visibleKeys"
            :key="key"
            :locked="isFullscreen"
            :name="slotName(key)"
            :picked="picked === key"
            :slot-key="key"
            :stream-id="slots[key]"
            @clear="clearSlot(key)"
            @pick="pick(key)"
            @refresh="refresh(key)"
          />
        </div>
      </div>
    </div>
  </ColPage>
</template>
