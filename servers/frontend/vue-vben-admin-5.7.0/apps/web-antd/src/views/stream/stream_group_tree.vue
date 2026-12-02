<script lang="ts" setup>
import type { VbenDropdownMenuItem } from '@vben/common-ui';

import type { StreamGroupFormPayload } from './stream_group_create';
import type { StreamGroupNode, StreamGroupTreeNode } from './stream_group_tree';
import type { StreamPageApi } from './stream_page';

import { inject } from 'vue';

import { Tree, useVbenModal, VbenDropdownMenu, VbenIconButton } from '@vben/common-ui';
import { EllipsisVertical } from '@vben/icons';

import { deleteStreamGroup } from '#/api/stream/stream_group';
import { ALL_GROUP_ID, STREAM_GROUP_MENU_ACTIONS, STREAM_GROUP_TREE_ROW_HEIGHT, STREAM_GROUP_TREE_WIDTH } from '#/constants/stream_group_tree_const';
import { $t } from '#/locales';

import StreamGroupCreateModal from './stream_group_create.vue';
import { STREAM_PAGE } from './stream_page';

const props = defineProps<{
  selectedId: string;
  treeData: StreamGroupNode[];
}>();

const emit = defineEmits<{
  select: [item: { value: StreamGroupTreeNode }];
}>();

const page = inject(STREAM_PAGE) as StreamPageApi;

const [CreateGroupModal, createGroupModalApi] = useVbenModal({
  connectedComponent: StreamGroupCreateModal,
});

const deleteGroup = async (group: StreamGroupNode) => {
  page.replaceTree(await deleteStreamGroup(group.id));
  await page.reloadStreams();
};

const streamGroupMenuHandlers: Record<
  (typeof STREAM_GROUP_MENU_ACTIONS)[number]['key'],
  (group: StreamGroupNode) => void
> = {
  createGroup: (group) => {
    createGroupModalApi.setData({ group, mode: 'create' } satisfies StreamGroupFormPayload).open();
  },
  deleteGroup: (group) => {
    deleteGroup(group);
  },
  editGroup: (group) => {
    createGroupModalApi.setData({ group, mode: 'edit' } satisfies StreamGroupFormPayload).open();
  },
};

const streamGroupMenus = (group: StreamGroupNode): VbenDropdownMenuItem[] =>
  STREAM_GROUP_MENU_ACTIONS.map((action) => ({
    disabled: group.id === ALL_GROUP_ID && !action.allEnabled,
    handler: streamGroupMenuHandlers[action.key].bind(null, group),
    label: $t(`stream.${action.key}`),
    value: action.key,
  }));

const streamTreeLabel = (node: StreamGroupTreeNode) => {
  const label = node.id === ALL_GROUP_ID ? $t('stream.all') : node.name;
  return label;
};
</script>

<template>
  <CreateGroupModal />
  <aside
    class="stream-group-tree h-full shrink-0 overflow-auto pr-2"
    :style="{ width: `${STREAM_GROUP_TREE_WIDTH}px` }"
  >
    <Tree
      bordered
      class="h-full bg-card font-normal"
      :default-expanded-level="3"
      label-field="name"
      :model-value="props.selectedId"
      :show-icon="false"
      :tree-data="props.treeData"
      value-field="id"
      @select="emit('select', $event)"
    >
      <template #node="{ value }">
        <div class="flex w-full min-w-0 items-center">
          <span class="min-w-0 truncate" :title="streamTreeLabel(value)">{{ streamTreeLabel(value) }}</span>
          <div
            v-if="value.type === 'group'"
            class="ml-auto shrink-0"
            @click.stop
            @mousedown.stop
          >
            <VbenDropdownMenu content-class="min-w-0" :menus="streamGroupMenus(value)">
              <VbenIconButton>
                <EllipsisVertical class="size-4" />
              </VbenIconButton>
            </VbenDropdownMenu>
          </div>
        </div>
      </template>
    </Tree>
  </aside>
</template>

<style scoped>
.stream-group-tree :deep(.container > div:has(.item-all-checkbox)) {
  display: none;
}

.stream-group-tree :deep(.tree-node) {
  height: v-bind('`${STREAM_GROUP_TREE_ROW_HEIGHT}px`');
}

.stream-group-tree :deep(.tree-node > .h-4.w-4:last-child) {
  display: none;
}

.stream-group-tree :deep(.item-checkbox) {
  min-width: 0;
  flex: 1 1 auto;
  width: auto;
}

.stream-group-tree :deep(.fade-enter-from),
.stream-group-tree :deep(.fade-leave-to) {
  transform: scaleY(0.01);
}
</style>
