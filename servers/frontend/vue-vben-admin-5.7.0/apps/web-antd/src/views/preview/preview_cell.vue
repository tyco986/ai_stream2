<script lang="ts" setup>
import type { PreviewPlayers } from './preview_players';
import type { PreviewSlotKey } from './preview_slot';

import { computed, inject, nextTick, onMounted, ref, watch } from 'vue';

import { VbenIconButton, VbenSpinner } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { useFullscreen } from '@vueuse/core';

import {
  PREVIEW_DISABLED_ICON_CLASS,
  PREVIEW_REFRESH_ICON,
  PREVIEW_REFRESH_ICON_CLASS,
  PREVIEW_SLOT_BAR_CLASS,
  PREVIEW_SLOT_INDEX_CLASS,
  PREVIEW_SLOT_SELECTED_CLASS,
  PREVIEW_SLOT_SURFACE_CLASS,
} from '#/constants/preview_slot_const';
import { $t } from '#/locales';

import { previewInfoText, previewSlotIcon } from './preview_slot';
import { PREVIEW_PLAYERS } from './preview_players';

const props = defineProps<{
  locked: boolean;
  name: string;
  picked: boolean;
  slotKey: PreviewSlotKey;
  streamId: null | string;
}>();

const emit = defineEmits<{
  clear: [];
  pick: [];
  refresh: [];
}>();

const players = inject(PREVIEW_PLAYERS) as PreviewPlayers;
const shellRef = ref<HTMLElement>();
const hostRef = ref<HTMLElement>();
const infoRef = ref<HTMLElement>();
const scrolling = ref(false);
const { isFullscreen, toggle } = useFullscreen(shellRef);
const player = computed(() => (props.streamId ? players.players[props.streamId] : undefined));
const playing = computed(() => player.value?.state.phase === 'playing');
const text = computed(() =>
  previewInfoText(
    playing.value ? player.value?.state.width ?? 0 : 0,
    playing.value ? player.value?.state.height ?? 0 : 0,
    props.slotKey,
    props.name,
  ),
);

const measure = async () => {
  scrolling.value = false;
  await nextTick();
  const element = infoRef.value;
  scrolling.value = Boolean(element && element.scrollWidth > element.clientWidth);
};

const syncHost = () => {
  const host = hostRef.value;
  const id = props.streamId;
  host && id && players.attach(host, id, props.name);
  host && !id && players.detach(host);
};

const togglePlay = () => {
  const current = player.value;
  current && (current.state.paused ? current.play() : current.pause());
};

const toggleFullscreen = () => {
  void toggle();
};

onMounted(syncHost);

watch(() => [props.streamId, props.name, hostRef.value] as const, syncHost);

watch(text, () => {
  measure();
});
</script>

<template>
  <div
    ref="shellRef"
    class="group relative min-h-0 min-w-0 overflow-hidden"
    :class="[PREVIEW_SLOT_SURFACE_CLASS, props.picked && !props.locked ? PREVIEW_SLOT_SELECTED_CLASS : '']"
    @click="props.locked || emit('pick')"
  >
    <div
      v-if="!props.streamId"
      class="flex h-full items-center justify-center"
      :class="PREVIEW_SLOT_INDEX_CLASS"
    >
      {{ props.slotKey }}
    </div>
    <div v-else ref="hostRef" class="h-full w-full"></div>
    <VbenSpinner v-if="player?.state.phase === 'loading'" spinning />
    <button
      v-if="player?.state.phase === 'failed' && !props.locked"
      class="absolute inset-0 z-[110] flex items-center justify-center"
      type="button"
      @click.stop="emit('refresh')"
    >
      <IconifyIcon class="size-10" :class="PREVIEW_REFRESH_ICON_CLASS" :icon="PREVIEW_REFRESH_ICON" />
    </button>
    <div
      v-if="props.streamId && !props.locked"
      class="absolute inset-x-0 top-0 z-[120] flex items-center opacity-0 transition group-hover:opacity-100"
      :class="PREVIEW_SLOT_BAR_CLASS"
      @click.stop
    >
      <VbenIconButton
        :class="PREVIEW_DISABLED_ICON_CLASS"
        :disabled="!playing"
        :tooltip="$t(player?.state.paused ? 'preview.play' : 'preview.pause')"
        @click="togglePlay"
      >
        <IconifyIcon
          class="size-4"
          :icon="previewSlotIcon(player?.state.paused ? 'play' : 'pause')"
        />
      </VbenIconButton>
      <div class="h-4 w-px bg-border"></div>
      <VbenIconButton
        :class="PREVIEW_DISABLED_ICON_CLASS"
        :disabled="!playing"
        :tooltip="$t('preview.fullscreen')"
        @click="toggleFullscreen"
      >
        <IconifyIcon class="size-4" :icon="previewSlotIcon(isFullscreen ? 'exit' : 'fullscreen')" />
      </VbenIconButton>
      <div class="h-4 w-px bg-border"></div>
      <div ref="infoRef" class="min-w-0 flex-1 overflow-hidden px-2 text-xs whitespace-nowrap">
        <span :class="scrolling ? 'preview-slot-marquee' : ''">{{ text }}</span>
      </div>
      <div class="h-4 w-px bg-border"></div>
      <VbenIconButton :tooltip="$t('preview.unattach')" @click="emit('clear')">
        <IconifyIcon class="size-4" :icon="previewSlotIcon('unattach')" />
      </VbenIconButton>
    </div>
  </div>
</template>

<style scoped>
.preview-slot-marquee {
  display: inline-block;
  padding-left: 100%;
  animation: preview-slot-marquee 8s linear infinite;
}

@keyframes preview-slot-marquee {
  to {
    transform: translateX(-100%);
  }
}
</style>
