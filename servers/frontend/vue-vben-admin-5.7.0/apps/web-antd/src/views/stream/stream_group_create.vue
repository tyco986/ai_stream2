<script lang="ts" setup>
import type { StreamGroupCreateRow, StreamGroupFormPayload } from './stream_group_create';
import type { StreamGroupNode } from './stream_group_tree';
import type { StreamPageApi } from './stream_page';

import { computed, inject, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { ChevronLeft, ChevronRight } from '@vben/icons';

import { useElementSize, useWindowSize } from '@vueuse/core';
import { Button, Input, Select } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createStreamGroup,
  listStreamGroupCandidates,
  listStreamGroupMembers,
  setStreamGroupMembers,
  updateStreamGroup,
} from '#/api/stream/stream_group';
import {
  STREAM_GROUP_CREATE_MODAL_PLACEMENT,
  STREAM_GROUP_CREATE_MODAL_WIDTH,
} from '#/constants/stream_group_create_const';
import { ALL_GROUP_ID } from '#/constants/stream_group_tree_const';
import { $t } from '#/locales';
import { applyModalPlacement, clearModalPlacement } from '#/utils/modalPlacement/modalPlacement';
import { applyModalSize, clearModalSize, modalSize } from '#/utils/modalPlacement/modalSize';
import { gridContentElement } from '#/utils/vxeGrid/gridContentElement';

import { streamCreateGroupId, streamCreateGroupOptions } from './stream_create';
import { STREAM_PAGE } from './stream_page';
import {
  streamGroupCreateCandidates,
  streamGroupCreateColumnWidths,
  streamGroupCreateGridColumns,
  streamGroupCreateGridOptions,
  streamGroupCreateMoved,
  streamGroupCreateRowClass,
  streamGroupMemberRow,
  streamGroupMembersChanged,
} from './stream_group_create';

const STREAM_GROUP_CREATE_MODAL_PREFIX = 'stream-group-create';

const STREAM_GROUP_CREATE_MODAL_CLASS =
  'inset-x-auto! right-auto! mx-0! left-[var(--stream-group-create-modal-left)]! top-[var(--stream-group-create-modal-top)]! h-[var(--stream-group-create-modal-height)]! max-h-none! w-[var(--stream-group-create-modal-width)]! max-w-none! transform-[translate(var(--stream-group-create-modal-tx),var(--stream-group-create-modal-ty))]! transition-none!';

const STREAM_GROUP_CREATE_DROPDOWN_Z_INDEX = 3000;

const STREAM_GROUP_CREATE_MOVE_BUTTON_CLASS =
  'disabled:bg-muted! disabled:text-muted-foreground! disabled:opacity-100! disabled:shadow-none!';

const opened = ref(false);
const name = ref('');
const parentId = ref(ALL_GROUP_ID);
const candidates = ref<StreamGroupCreateRow[]>([]);
const members = ref<StreamGroupCreateRow[]>([]);
const initialMemberIds = ref<string[]>([]);
const candidateSelected = ref(0);
const memberSelected = ref(0);
const candidateWrapRef = ref<HTMLElement>();
const memberWrapRef = ref<HTMLElement>();
const { height: windowHeight, width: windowWidth } = useWindowSize();
const { width: candidateWidth } = useElementSize(
  computed(() => gridContentElement(candidateWrapRef.value)),
);
const { width: memberWidth } = useElementSize(
  computed(() => gridContentElement(memberWrapRef.value)),
);
const candidateWidths = computed(() => streamGroupCreateColumnWidths(candidateWidth.value));
const memberWidths = computed(() => streamGroupCreateColumnWidths(memberWidth.value));
const page = inject(STREAM_PAGE) as StreamPageApi;
const groupOptions = computed(() => streamCreateGroupOptions(page.tree.value));

const syncCandidateSelected = (params: { records: StreamGroupCreateRow[] }) => {
  candidateSelected.value = params.records.length;
};

const syncMemberSelected = (params: { records: StreamGroupCreateRow[] }) => {
  memberSelected.value = params.records.length;
};

const [CandidateGrid, candidateGridApi] = useVbenVxeGrid<StreamGroupCreateRow>({
  class: 'min-h-0 flex-1',
  gridClass: 'p-0',
  gridEvents: {
    checkboxAll: syncCandidateSelected,
    checkboxChange: syncCandidateSelected,
  },
  gridOptions: streamGroupCreateGridOptions(streamGroupCreateColumnWidths(0)),
});

const [MemberGrid, memberGridApi] = useVbenVxeGrid<StreamGroupCreateRow>({
  class: 'min-h-0 flex-1',
  gridClass: 'p-0',
  gridEvents: {
    checkboxAll: syncMemberSelected,
    checkboxChange: syncMemberSelected,
  },
  gridOptions: streamGroupCreateGridOptions(streamGroupCreateColumnWidths(0)),
});

const syncModalFrame = () => {
  applyModalPlacement(STREAM_GROUP_CREATE_MODAL_PREFIX, STREAM_GROUP_CREATE_MODAL_PLACEMENT);
  applyModalSize(
    STREAM_GROUP_CREATE_MODAL_PREFIX,
    modalSize(STREAM_GROUP_CREATE_MODAL_WIDTH, {
      height: windowHeight.value,
      width: windowWidth.value,
    }),
  );
};

const clearModalFrame = () => {
  clearModalPlacement(STREAM_GROUP_CREATE_MODAL_PREFIX);
  clearModalSize(STREAM_GROUP_CREATE_MODAL_PREFIX);
};

const syncGrids = () => {
  candidateGridApi.setGridOptions({ data: candidates.value });
  memberGridApi.setGridOptions({ data: members.value });
  candidateSelected.value = 0;
  memberSelected.value = 0;
};

const moveToMembers = () => {
  const moved = streamGroupCreateMoved(
    candidates.value,
    members.value,
    candidateGridApi.grid.getCheckboxRecords().map((row) => row.id),
    true,
  );
  candidates.value = moved.source;
  members.value = moved.target;
  syncGrids();
};

const moveToCandidates = () => {
  const moved = streamGroupCreateMoved(
    members.value,
    candidates.value,
    memberGridApi.grid.getCheckboxRecords().map((row) => row.id),
    false,
  );
  members.value = moved.source;
  candidates.value = moved.target;
  syncGrids();
};

const applyRows = (nextMembers: StreamGroupCreateRow[], nextCandidates: StreamGroupCreateRow[]) => {
  members.value = nextMembers;
  candidates.value = nextCandidates;
  initialMemberIds.value = nextMembers.map((row) => row.id);
  syncGrids();
};

const loadEditRows = async (group: StreamGroupNode) => {
  const [memberRows, candidateRows] = await Promise.all([
    listStreamGroupMembers(group.id),
    listStreamGroupCandidates(group.id),
  ]);
  const editing = opened.value && modalApi.getData<StreamGroupFormPayload>()?.mode === 'edit';
  editing
    ? applyRows(memberRows.map(streamGroupMemberRow), candidateRows.map(streamGroupMemberRow))
    : undefined;
  editing ? modalApi.setState({ confirmDisabled: name.value.trim() === '' }) : undefined;
};

const confirmGroup = async () => {
  const payload = modalApi.getData<StreamGroupFormPayload>();
  const saved = await (payload.mode === 'edit'
    ? updateStreamGroup(payload.group.id, {
        name: name.value.trim(),
        parent_id: parentId.value,
      })
    : createStreamGroup(parentId.value, name.value.trim()));
  const memberIds = members.value.map((row) => row.id);
  await (streamGroupMembersChanged(memberIds, initialMemberIds.value)
    ? setStreamGroupMembers(saved.id, memberIds)
    : Promise.resolve());
  await page.loadTree();
  await page.reloadStreams();
  modalApi.close();
};

const [Modal, modalApi] = useVbenModal({
  class: STREAM_GROUP_CREATE_MODAL_CLASS,
  confirmDisabled: true,
  contentClass: 'flex min-h-0 flex-col overflow-hidden',
  fullscreenButton: false,
  onConfirm() {
    confirmGroup();
  },
  onOpenChange(isOpen) {
    opened.value = isOpen;
    const payload = modalApi.getData<StreamGroupFormPayload>();
    const editing = payload?.mode === 'edit';
    const group = payload?.group;
    name.value = editing && group ? group.name : '';
    parentId.value = (editing ? group?.parent_id : group?.id) ?? ALL_GROUP_ID;
    applyRows(
      [],
      isOpen && !editing ? streamGroupCreateCandidates(page.tree.value) : [],
    );
    isOpen && editing && group ? loadEditRows(group) : undefined;
    modalApi.setState({
      confirmDisabled: editing || name.value.trim() === '',
      title: editing ? $t('stream.editGroup') : $t('stream.createGroup'),
    });
    isOpen ? syncModalFrame() : clearModalFrame();
  },
  title: $t('stream.createGroup'),
});

watch(candidateWidths, (value) => {
  candidateGridApi.setGridOptions({ columns: streamGroupCreateGridColumns(value) });
});

watch(memberWidths, (value) => {
  memberGridApi.setGridOptions({ columns: streamGroupCreateGridColumns(value) });
});

watch(name, (value) => {
  modalApi.setState({ confirmDisabled: value.trim() === '' });
});

watch([windowWidth, windowHeight], () => {
  if (opened.value) {
    syncModalFrame();
  }
});
</script>

<template>
  <Modal>
    <div class="flex h-full min-h-0 flex-col gap-2">
      <div class="grid shrink-0 grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-2">
        <span>{{ $t('stream.name') }}</span>
        <Input v-model:value="name" allow-clear size="small" />
        <span>{{ $t('stream.parent') }}</span>
        <Select
          allow-clear
          class="w-full"
          :dropdown-style="{ zIndex: STREAM_GROUP_CREATE_DROPDOWN_Z_INDEX }"
          :options="groupOptions"
          size="small"
          :value="parentId"
          @update:value="(value) => { parentId = streamCreateGroupId(value as null | string | undefined); }"
        />
      </div>
      <div class="flex min-h-0 flex-1 gap-2">
        <div ref="candidateWrapRef" class="flex min-h-0 min-w-0 flex-1 flex-col gap-1">
          <div class="shrink-0 text-sm">{{ $t('stream.candidates') }}</div>
          <CandidateGrid>
            <template #name="{ row }">
              <span :class="streamGroupCreateRowClass(row)">{{ row.name }}</span>
            </template>
            <template #group="{ row }">
              <span :class="streamGroupCreateRowClass(row)">{{ row.group_name }}</span>
            </template>
          </CandidateGrid>
        </div>
        <div class="flex shrink-0 flex-col justify-center gap-2">
          <Button
            :class="STREAM_GROUP_CREATE_MOVE_BUTTON_CLASS"
            :disabled="candidateSelected === 0"
            shape="circle"
            type="primary"
            @click="moveToMembers"
          >
            <template #icon>
              <ChevronRight class="size-4" :stroke-width="3" />
            </template>
          </Button>
          <Button
            :class="STREAM_GROUP_CREATE_MOVE_BUTTON_CLASS"
            :disabled="memberSelected === 0"
            shape="circle"
            type="primary"
            @click="moveToCandidates"
          >
            <template #icon>
              <ChevronLeft class="size-4" :stroke-width="3" />
            </template>
          </Button>
        </div>
        <div ref="memberWrapRef" class="flex min-h-0 min-w-0 flex-1 flex-col gap-1">
          <div class="shrink-0 text-sm">{{ $t('stream.members') }}</div>
          <MemberGrid>
            <template #name="{ row }">
              <span :class="streamGroupCreateRowClass(row)">{{ row.name }}</span>
            </template>
            <template #group="{ row }">
              <span :class="streamGroupCreateRowClass(row)">{{ row.group_name }}</span>
            </template>
          </MemberGrid>
        </div>
      </div>
    </div>
  </Modal>
</template>
