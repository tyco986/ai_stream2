<script lang="ts" setup>
import type { MediaRow } from './media';

import type { MediaTab } from '#/constants/media_const';
import type { MediaFolderMode } from '#/constants/media_remove_folder_const';

import { computed, onMounted, provide, ref, watch } from 'vue';

import { globalShareState, Page, useVbenModal, VbenButton, VbenIconButton } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';
import { useUserStore } from '@vben/stores';
import { formatDateTime } from '@vben/utils';

import { useElementSize } from '@vueuse/core';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  downloadMedia,
  downloadMediaFiles,
  listMediaFiles,
  listMediaFolders,
  listMediaPublish,
  publishMedia,
  removeMedia,
  unpublishMedia,
  uploadMedia,
} from '#/api/media/media';
import { DEBUG_USERNAME } from '#/constants/global_const';
import {
  MEDIA_DEFAULT_TAB,
  MEDIA_DISABLED_BUTTON_CLASS,
  MEDIA_DISABLED_ICON_CLASS,
  MEDIA_OPS,
  MEDIA_PAGE_SIZE,
  MEDIA_ROLE_OPS,
  MEDIA_ROLE_TABS,
  MEDIA_TOOLBAR_ACTIONS,
  MEDIA_UPLOAD_ACCEPT,
  MEDIA_VIDEO_TYPE,
  MEDIA_ZIP_NAME,
} from '#/constants/media_const';
import { $t } from '#/locales';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import {
  mediaColumnWidths,
  mediaFilterSchema,
  mediaFolderName,
  mediaFolderOptions,
  mediaFolderRows,
  mediaFolderValue,
  mediaGridColumns,
  mediaGridOptions,
  mediaOpAppearance,
  mediaPublishName,
  mediaReportFailed,
  saveMediaBlob,
} from './media';
import MediaFolderModal from './media_folder.vue';
import MediaPreviewModal from './media_ops_preview.vue';
import { MEDIA_PAGE } from './media_page';

const userStore = useUserStore();
const isDebug = computed(() => userStore.userInfo?.username === DEBUG_USERNAME);
const uploadComponent = globalShareState.getComponents().Upload;
const tab = ref<MediaTab>(MEDIA_DEFAULT_TAB);
const folder = ref('');
const date = ref('');
const folders = ref<ReturnType<typeof mediaFolderRows>>([]);
const publishNames = ref(new Set<string>());
const busy = ref(new Set<string>());
const selectedCount = ref(0);
const wrapRef = ref<HTMLElement>();
const { width } = useElementSize(computed(() => gridContentElement(wrapRef.value)));
const widths = computed(() => mediaColumnWidths(width.value));
const tabs = computed(() => (isDebug.value ? MEDIA_ROLE_TABS.debug : MEDIA_ROLE_TABS.user));
const tabOptions = computed(() => tabs.value.map((value) => ({ label: $t(`media.tab.${value}`), value })));
const actions = computed(() => MEDIA_TOOLBAR_ACTIONS[tab.value]);
const ops = computed(() => (isDebug.value ? MEDIA_ROLE_OPS.debug : MEDIA_ROLE_OPS.user));

const [FolderModal, folderModalApi] = useVbenModal({
  connectedComponent: MediaFolderModal,
});

const [PreviewModal, previewModalApi] = useVbenModal({
  connectedComponent: MediaPreviewModal,
});

const queryFiles = ({
  page,
}: {
  page: { currentPage: number; pageSize: number };
}) =>
  listMediaFiles(tab.value, {
    page: page.currentPage,
    page_size: page.pageSize || MEDIA_PAGE_SIZE,
    ...(date.value ? { date: date.value } : {}),
    ...(tab.value === 'upload'
      ? (folder.value
        ? { user_id: folder.value }
        : {})
      : (folder.value
        ? { folder: folder.value }
        : {})),
  });

const syncSelected = (params: { records: MediaRow[] }) => {
  selectedCount.value = params.records.length;
};

const [Grid, gridApi] = useVbenVxeGrid<MediaRow>({
  class: 'border',
  gridEvents: {
    checkboxAll: syncSelected,
    checkboxChange: syncSelected,
  },
  gridOptions: mediaGridOptions(mediaColumnWidths(0), queryFiles),
});

const reloadFiles = async () => {
  await gridApi.reload();
  selectedCount.value = gridApi.grid?.getCheckboxRecords?.().length ?? 0;
};

const refreshFiles = async () => {
  await gridApi.grid?.setCurrentPage(1);
  await gridApi.query();
  selectedCount.value = gridApi.grid?.getCheckboxRecords?.().length ?? 0;
};

const textValue = (value: unknown) => (typeof value === 'string' ? value : '');

const applyFilter = (values: Record<string, unknown>) => {
  const nextFolder = textValue(values.folder);
  const nextDate = textValue(values.date);
  const changed = nextFolder !== folder.value || nextDate !== date.value;
  folder.value = nextFolder;
  date.value = nextDate;
  changed && refreshFiles();
};

const [FilterForm, filterApi] = useVbenForm({
  commonConfig: { formItemClass: 'pb-0', hideLabel: true },
  compact: true,
  handleValuesChange: applyFilter,
  layout: 'inline',
  schema: mediaFilterSchema(MEDIA_DEFAULT_TAB, []),
  showDefaultActions: false,
  wrapperClass: 'flex-row flex-nowrap items-center gap-2',
});

const loadFolders = async () => {
  const rows = mediaFolderRows(await listMediaFolders(tab.value));
  const values = new Set(rows.map((row) => mediaFolderValue(tab.value, row)));
  const kept = values.has(folder.value) ? folder.value : '';
  folders.value = rows;
  folder.value = kept;
  await filterApi.setFieldValue('folder', kept, false);
  filterApi.updateSchema([
    {
      componentProps: { options: mediaFolderOptions(tab.value, rows) },
      fieldName: 'folder',
    },
  ]);
};

const loadPublish = async () => {
  publishNames.value = new Set(Object.keys(await listMediaPublish()));
};

const reloadMedia = async () => {
  const previous = folder.value;
  await loadFolders();
  await (folder.value === previous ? reloadFiles() : refreshFiles());
};

provide(MEDIA_PAGE, { reloadMedia });

const selectTab = async (value: MediaTab) => {
  tab.value = value;
  folder.value = '';
  await filterApi.setFieldValue('folder', '', false);
  await loadFolders();
  await refreshFiles();
};

const selectedIds = () => gridApi.grid.getCheckboxRecords().map((row) => row.id);

const downloadSelected = async () => {
  saveMediaBlob(await downloadMediaFiles(selectedIds()), MEDIA_ZIP_NAME);
};

const removeSelected = async () => {
  mediaReportFailed(await removeMedia(selectedIds()));
  await reloadMedia();
};

const openFolders = (mode: MediaFolderMode) => {
  folderModalApi.setData({ mode, rows: folders.value }).open();
};

const sendUpload = async (files: File[]) => {
  mediaReportFailed(await uploadMedia(userStore.userInfo?.userId ?? '', files));
  await reloadMedia();
};

const stageUpload = (file: File, fileList: File[]) => {
  const last = fileList[fileList.length - 1];
  last === file && sendUpload(fileList);
  return false;
};

const toolbarHandlers = {
  download: downloadSelected,
  downloadFolder: () => openFolders('download'),
  remove: removeSelected,
  removeFolder: () => openFolders('remove'),
};

const runToolbar = (key: 'upload' | keyof typeof toolbarHandlers) => {
  key === 'upload' || toolbarHandlers[key]();
};

const busyKey = (id: string, key: string) => `${id}:${key}`;

const beginBusy = (id: string, key: string) => {
  busy.value = new Set([...busy.value, busyKey(id, key)]);
};

const endBusy = (id: string, key: string) => {
  const token = busyKey(id, key);
  busy.value = new Set([...busy.value].filter((item) => item !== token));
};

const downloadRow = async (row: MediaRow) => {
  beginBusy(row.id, 'download');
  try {
    saveMediaBlob(await downloadMedia(row.id), row.name);
  } finally {
    endBusy(row.id, 'download');
  }
};

const removeRow = async (row: MediaRow) => {
  mediaReportFailed(await removeMedia([row.id]));
  await reloadMedia();
};

const togglePublish = async (row: MediaRow) => {
  const published = publishNames.value.has(mediaPublishName(row));
  beginBusy(row.id, 'publish');
  try {
    await (published ? unpublishMedia(row.id) : publishMedia(row.id));
    await loadPublish();
  } finally {
    endBusy(row.id, 'publish');
  }
};

const openPreview = (row: MediaRow) => {
  const pageRows = gridApi.grid.getTableData().fullData as MediaRow[];
  const index = pageRows.findIndex((item) => item.id === row.id);
  previewModalApi.setData({ index: Math.max(0, index), rows: pageRows }).open();
};

const opsHandlers = {
  download: downloadRow,
  preview: openPreview,
  publish: togglePublish,
  remove: removeRow,
};

const opState = (row: MediaRow, key: (typeof MEDIA_OPS)[number]) => {
  const loading = busy.value.has(busyKey(row.id, key));
  const published = publishNames.value.has(mediaPublishName(row));
  const states = {
    download: loading ? 'loading' : 'default',
    preview: 'default',
    publish: loading ? 'loading' : (published ? 'active' : 'default'),
    remove: 'default',
  } as const;
  return states[key];
};

const opDisabled = (row: MediaRow, key: (typeof MEDIA_OPS)[number]) =>
  busy.value.has(busyKey(row.id, key)) || (key === 'publish' && row.type !== MEDIA_VIDEO_TYPE);

watch(widths, (value) => {
  gridApi.setGridOptions({ columns: mediaGridColumns(value) });
});

onMounted(() => {
  loadFolders();
  isDebug.value && loadPublish();
});
</script>

<template>
  <Page auto-content-height>
    <FolderModal />
    <PreviewModal />
    <div class="flex h-full min-h-0 flex-col gap-3">
      <div class="flex w-full gap-3">
        <VbenButton
          v-for="item in tabOptions"
          :key="item.value"
          class="min-w-0 flex-1"
          :class="tab === item.value ? 'border-primary! bg-transparent! text-primary! hover:bg-transparent! hover:text-primary!' : ''"
          size="lg"
          variant="outline"
          @click="selectTab(item.value)"
        >
          {{ item.label }}
        </VbenButton>
      </div>
      <div ref="wrapRef" class="min-h-0 flex-1">
        <Grid>
          <template #toolbar-actions>
            <div class="flex flex-nowrap gap-2 [&>div]:w-auto">
              <template v-for="action in actions" :key="action.key">
                <component
                  :is="uploadComponent"
                  v-if="action.key === 'upload'"
                  :accept="MEDIA_UPLOAD_ACCEPT"
                  :before-upload="stageUpload"
                  :directory="false"
                  :multiple="true"
                  :show-upload-list="false"
                >
                  <span
                    class="inline-flex h-8 items-center justify-center rounded-md bg-primary px-2 text-xs font-medium text-primary-foreground shadow hover:bg-primary/90"
                  >
                    {{ $t('media.upload') }}
                  </span>
                </component>
                <VbenButton
                  v-else
                  :class="MEDIA_DISABLED_BUTTON_CLASS"
                  :disabled="action.needsSelection && !selectedCount"
                  size="sm"
                  @click="runToolbar(action.key)"
                >
                  {{ $t(`media.${action.key}`) }}
                </VbenButton>
              </template>
            </div>
          </template>
          <template #toolbar-tools>
            <FilterForm />
          </template>
          <template #updatedAt="{ row }">
            {{ formatDateTime(row.updated_at) }}
          </template>
          <template #folder="{ row }">
            {{ mediaFolderName(row.folder) }}
          </template>
          <template #ops="{ row }">
            <div class="inline-flex">
              <VbenIconButton
                v-for="key in ops"
                :key="key"
                :class="MEDIA_DISABLED_ICON_CLASS"
                :disabled="opDisabled(row, key)"
                :tooltip="$t(`media.${key}`)"
                @click="opsHandlers[key](row)"
              >
                <IconifyIcon
                  class="size-4"
                  :class="opDisabled(row, key) ? 'text-muted-foreground' : [mediaOpAppearance(key, opState(row, key)).color, mediaOpAppearance(key, opState(row, key)).animate]"
                  :icon="mediaOpAppearance(key, opState(row, key)).icon"
                />
              </VbenIconButton>
            </div>
          </template>
        </Grid>
      </div>
    </div>
  </Page>
</template>
