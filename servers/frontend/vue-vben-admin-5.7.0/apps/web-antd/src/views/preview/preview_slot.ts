import {
  PREVIEW_DIRTY_MARK,
  PREVIEW_HLS_PATH,
  PREVIEW_LAYOUT_DEFAULT,
  PREVIEW_LAYOUTS,
  PREVIEW_SLOT_ACTIONS,
  PREVIEW_SLOT_COUNT,
  PREVIEW_SLOT_KEYS,
} from '#/constants/preview_slot_const';

export type PreviewLayout = (typeof PREVIEW_LAYOUTS)[number];

export type PreviewSlotKey = (typeof PREVIEW_SLOT_KEYS)[number];

export type PreviewSlotMap = Record<PreviewSlotKey, null | string>;

export const previewHlsUrl = (name: string) => {
  const url = PREVIEW_HLS_PATH.replace('{name}', encodeURIComponent(name));
  return url;
};

export const previewLayout = (value: string) => {
  const layout = PREVIEW_LAYOUTS.find((item) => item === value) ?? PREVIEW_LAYOUT_DEFAULT;
  return layout;
};

export const previewLayoutSide = (layout: PreviewLayout) => {
  const side = Number(layout[0]);
  return side;
};

export const previewLayoutCount = (layout: PreviewLayout) => {
  const count = previewLayoutSide(layout) ** 2;
  return count;
};

export const previewVisibleKeys = (layout: PreviewLayout) => {
  const keys = PREVIEW_SLOT_KEYS.slice(0, previewLayoutCount(layout));
  return keys;
};

export const previewEmptySlots = () => {
  const slots = Object.fromEntries(
    PREVIEW_SLOT_KEYS.slice(0, PREVIEW_SLOT_COUNT).map((key) => [key, null]),
  ) as PreviewSlotMap;
  return slots;
};

export const previewSlotsFromPreset = (items: Record<string, null | { id: string; name: string }>) => {
  const names: Record<string, string> = {};
  const slots = previewEmptySlots();
  for (const key of PREVIEW_SLOT_KEYS) {
    const stream = items[key];
    slots[key] = stream?.id ?? null;
    stream && (names[stream.id] = stream.name);
  }
  const result = { names, slots };
  return result;
};

export const previewFitLayout = (slots: PreviewSlotMap, layout: PreviewLayout) => {
  const visible = new Set<string>(previewVisibleKeys(layout));
  const next = Object.fromEntries(
    PREVIEW_SLOT_KEYS.map((key) => [key, visible.has(key) ? slots[key] : null]),
  ) as PreviewSlotMap;
  return next;
};

export const previewDraftSlots = (slots: PreviewSlotMap, layout: PreviewLayout) => {
  const draft = Object.fromEntries(previewVisibleKeys(layout).map((key) => [key, slots[key]]));
  return draft;
};

export const previewDirty = (
  layout: PreviewLayout,
  slots: PreviewSlotMap,
  savedLayout: PreviewLayout,
  savedSlots: PreviewSlotMap,
) => {
  const dirty =
    layout !== savedLayout || PREVIEW_SLOT_KEYS.some((key) => slots[key] !== savedSlots[key]);
  return dirty;
};

export const previewPresetLabel = (name: string, dirty: boolean) => {
  const label = dirty ? `${name}${PREVIEW_DIRTY_MARK}` : name;
  return label;
};

export const previewPicked = (picked: null | PreviewSlotKey, layout: PreviewLayout) => {
  const next = picked && previewVisibleKeys(layout).includes(picked) ? picked : null;
  return next;
};

export const previewPlace = (
  slots: PreviewSlotMap,
  layout: PreviewLayout,
  picked: null | PreviewSlotKey,
  id: string,
) => {
  const bound = PREVIEW_SLOT_KEYS.find((key) => slots[key] === id) ?? null;
  const visible = previewVisibleKeys(layout);
  const empty = visible.find((key) => slots[key] === null) ?? null;
  const last = visible[visible.length - 1] ?? null;
  const release = bound !== null && (picked === null || picked === bound);
  const target = picked ?? empty ?? last;
  const cleared = bound ? { ...slots, [bound]: null } : slots;
  const next = release ? cleared : target ? { ...cleared, [target]: id } : slots;
  return next;
};

export const previewInfoText = (width: number, height: number, slot: string, name: string) => {
  const size = width && height ? `${width}x${height}` : '';
  const text = `${size} | ${slot} | ${name}`;
  return text;
};

export const previewSlotIcon = (key: (typeof PREVIEW_SLOT_ACTIONS)[number]['key']) => {
  const icon = PREVIEW_SLOT_ACTIONS.find((item) => item.key === key)?.icon ?? '';
  return icon;
};
