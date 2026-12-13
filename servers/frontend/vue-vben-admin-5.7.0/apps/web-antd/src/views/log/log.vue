<script lang="ts" setup>
import type { LogDetailPayload, LogRow, LogTreeNode } from './log';

import { computed, ref, watch } from 'vue';

import { Tree, useVbenModal, VbenButton, VbenIconButton } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { useElementSize, useWindowSize } from '@vueuse/core';
import { DatePicker } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { disableLogs, enableLogs, getLoggers, getLogs, removeLogs, statusLogs } from '#/api/log/log';
import {
  LOG_DATE_FORMAT,
  LOG_DATE_WIDTH,
  LOG_DETAIL_EMPTY_CLASS,
  LOG_DETAIL_ICON,
  LOG_MODAL_PLACEMENT,
  LOG_MODAL_PREFIX,
  LOG_MODAL_WIDTH,
  LOG_POPUP_Z_INDEX,
  LOG_REDIS_PAGE,
  LOG_ENABLE_CLASS,
  LOG_SWITCH_DISABLED_CLASS,
  LOG_TOOLBAR_ACTIONS,
  LOG_TREE_WIDTH,
} from '#/constants/log_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import {
  logDateToday,
  logDetailEmpty,
  logEnabled,
  logGridColumns,
  logGridOptions,
  logHttpColumnWidths,
  logRedisColumnWidths,
  logRows,
  logTreeNodes,
} from './log';
import LogDetailModal from './log_detail.vue';

const LOG_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--log-modal-left)]! top-[var(--log-modal-top)]! h-[var(--log-modal-height)]! max-h-none! w-[var(--log-modal-width)]! max-w-none! transform-[translate(var(--log-modal-tx),var(--log-modal-ty))]! transition-none!';

const opened = ref(false);
const wrapRef = ref<HTMLElement>();
const date = ref(logDateToday());
const page = ref('');
const tree = ref<LogTreeNode[]>([]);
const rows = ref<LogRow[]>([]);
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const redis = computed(() => page.value === LOG_REDIS_PAGE);
const widths = computed(() =>
  redis.value ? logRedisColumnWidths(width.value) : logHttpColumnWidths(width.value),
);

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: LogDetailModal,
});

const [Grid, gridApi] = useVbenVxeGrid<LogRow>({
  class: 'border min-h-0 flex-1',
  gridOptions: logGridOptions(logHttpColumnWidths(0), false),
});

const syncModalFrame = () => {
  applyModalPlacement(LOG_MODAL_PREFIX, LOG_MODAL_PLACEMENT);
  applyModalSize(
    LOG_MODAL_PREFIX,
    modalSize(LOG_MODAL_WIDTH, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(LOG_MODAL_PREFIX);
  clearModalSize(LOG_MODAL_PREFIX);
};

const loadLogs = async () => {
  rows.value = logRows(await getLogs({ date: date.value, page: page.value }), page.value, date.value);
};

const openLogs = async () => {
  date.value = logDateToday();
  rows.value = [];
  syncModalFrame();
  const [status, loggers] = await Promise.all([statusLogs(), getLoggers()]);
  tree.value = logTreeNodes(loggers);
  page.value = tree.value[0]?.id ?? '';
  logEnabled.value = status.enabled;
  await loadLogs();
};

const [Modal] = useVbenModal({
  class: LOG_MODAL_CLASS,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  footer: false,
  fullscreenButton: false,
  onOpenChange(isOpen) {
    opened.value = isOpen;
    isOpen ? openLogs() : clearModalFrame();
  },
  title: $t('log.title'),
});

const toolbarDisabled = (key: (typeof LOG_TOOLBAR_ACTIONS)[number]['key']) =>
  ({
    disable: !logEnabled.value,
    enable: logEnabled.value,
    refresh: false,
    remove: false,
    removeAll: false,
  })[key];

const toolbarClass = (key: (typeof LOG_TOOLBAR_ACTIONS)[number]['key']) =>
  ({
    disable: LOG_SWITCH_DISABLED_CLASS,
    enable: `${LOG_ENABLE_CLASS} ${LOG_SWITCH_DISABLED_CLASS}`,
    refresh: '',
    remove: '',
    removeAll: '',
  })[key];

const toolbarHandlers: Record<(typeof LOG_TOOLBAR_ACTIONS)[number]['key'], () => void> = {
  disable: async () => {
    logEnabled.value = (await disableLogs()).enabled;
  },
  enable: async () => {
    logEnabled.value = (await enableLogs()).enabled;
  },
  refresh: () => {
    loadLogs();
  },
  remove: async () => {
    await removeLogs({ page: page.value });
    rows.value = [];
  },
  removeAll: async () => {
    await removeLogs();
    rows.value = [];
  },
};

const selectPage = (item: { value: LogTreeNode }) => {
  page.value = item.value.id;
  loadLogs();
};

const openDetail = (field: string, value: unknown) => {
  detailModalApi.setData({ title: $t(`log.${field}`), value } satisfies LogDetailPayload).open();
};

const datePopupContainer = (triggerNode: HTMLElement) => triggerNode.parentElement ?? document.body;

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: logGridColumns(value, redis.value) });
});

watch([windowWidth, windowHeight], () => {
  if (opened.value) {
    syncModalFrame();
  }
});
</script>

<template>
  <Modal>
    <DetailModal />
    <div class="flex h-full min-h-0">
      <aside
        class="log-page-tree h-full min-h-0 shrink-0 overflow-hidden pr-2"
        :style="{ width: `${LOG_TREE_WIDTH}px` }"
      >
        <Tree
          bordered
          class="h-full min-h-0 overflow-y-auto bg-card font-normal"
          label-field="name"
          :model-value="page"
          :show-icon="false"
          :tree-data="tree"
          value-field="id"
          @select="selectPage"
        >
          <template #node="{ value }">
            <div class="w-full min-w-0 truncate" :title="value.name">
              {{ value.name }}
            </div>
          </template>
        </Tree>
      </aside>
      <div ref="wrapRef" class="flex h-full min-w-0 flex-1 flex-col">
        <Grid :table-data="rows">
          <template #toolbar-actions>
            <div class="flex flex-wrap gap-2">
              <VbenButton
                v-for="action in LOG_TOOLBAR_ACTIONS"
                :key="action.key"
                :class="toolbarClass(action.key)"
                :disabled="toolbarDisabled(action.key)"
                size="sm"
                @click="toolbarHandlers[action.key]()"
              >
                {{ $t(`log.${action.key}`) }}
              </VbenButton>
            </div>
          </template>
          <template #toolbar-tools>
            <DatePicker
              v-model:value="date"
              :allow-clear="false"
              :format="LOG_DATE_FORMAT"
              :get-popup-container="datePopupContainer"
              :popup-style="{ zIndex: LOG_POPUP_Z_INDEX }"
              :style="{ width: `${LOG_DATE_WIDTH}px` }"
              :value-format="LOG_DATE_FORMAT"
              @change="loadLogs"
            />
          </template>
          <template #detail="{ column, row }">
            <VbenIconButton
              :disabled="logDetailEmpty(row[column.field])"
              :tooltip="$t(`log.${column.field}`)"
              @click="openDetail(column.field, row[column.field])"
            >
              <IconifyIcon
                class="size-4"
                :class="logDetailEmpty(row[column.field]) ? LOG_DETAIL_EMPTY_CLASS : 'text-foreground'"
                :icon="LOG_DETAIL_ICON"
              />
            </VbenIconButton>
          </template>
        </Grid>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.log-page-tree :deep(.container) {
  height: 100%;
  overflow-y: auto;
}

.log-page-tree :deep(.container > div:has(.item-all-checkbox)) {
  display: none;
}

.log-page-tree :deep(.tree-node > .h-4.w-4:last-child) {
  display: none;
}

.log-page-tree :deep(.item-checkbox) {
  min-width: 0;
  flex: 1 1 auto;
  width: auto;
}

.log-page-tree :deep(.fade-enter-from),
.log-page-tree :deep(.fade-leave-to) {
  transform: scaleY(0.01);
}
</style>
