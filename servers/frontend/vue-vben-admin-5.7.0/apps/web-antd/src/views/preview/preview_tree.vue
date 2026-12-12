<script lang="ts" setup>
import type { PreviewNode } from '#/api/preview/preview';

import { Tree } from '@vben/common-ui';

import { PREVIEW_TREE_ROW_HEIGHT, PREVIEW_TREE_WIDTH } from '#/constants/preview_tree_const';
import { $t } from '#/locales';

import { previewTreeBound, previewTreeLabel } from './preview_tree';

const props = defineProps<{
  boundIds: string[];
  treeData: PreviewNode[];
}>();

const emit = defineEmits<{
  select: [item: { value: PreviewNode }];
}>();

const bound = () => new Set(props.boundIds);

const label = (node: PreviewNode) => previewTreeLabel(node, $t('preview.all'));

const nodeClass = (node: PreviewNode | undefined) => previewTreeBound(node, bound());
</script>

<template>
  <aside
    class="preview-tree h-full min-w-0 overflow-auto"
    :style="{ '--preview-tree-width': `${PREVIEW_TREE_WIDTH}px` }"
  >
    <Tree
      bordered
      class="h-full bg-card font-normal"
      :default-expanded-level="3"
      label-field="name"
      :show-icon="false"
      :tree-data="props.treeData"
      value-field="id"
      @select="emit('select', $event)"
    >
      <template #node="{ value }">
        <span class="min-w-0 truncate" :class="nodeClass(value)" :title="label(value)">
          {{ label(value) }}
        </span>
      </template>
    </Tree>
  </aside>
</template>

<style scoped>
.preview-tree :deep(.container > div:has(.item-all-checkbox)) {
  display: none;
}

.preview-tree :deep(.tree-node) {
  height: v-bind('`${PREVIEW_TREE_ROW_HEIGHT}px`');
}

.preview-tree :deep(.tree-node > .h-4.w-4:last-child) {
  display: none;
}

.preview-tree :deep(.item-checkbox) {
  min-width: 0;
  flex: 1 1 auto;
  width: auto;
}

.preview-tree :deep(.fade-enter-from),
.preview-tree :deep(.fade-leave-to) {
  transform: scaleY(0.01);
}
</style>
