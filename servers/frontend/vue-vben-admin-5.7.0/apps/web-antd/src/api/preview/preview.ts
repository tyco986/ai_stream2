import { backend } from '#/api/backend';
import {
  PREVIEW_ACTIVE_PATH,
  PREVIEW_ITEM_PATH,
  PREVIEW_MAP_COLUMNS,
  PREVIEW_MAP_PATH,
  PREVIEW_PATH,
} from '#/constants/preview_const';
import { PREVIEW_TREE_PATH } from '#/constants/preview_tree_const';

export interface PreviewStreamNode {
  id: string;
  mount: boolean;
  name: string;
  record: boolean;
  status: 'offline' | 'online';
  type: 'stream';
}

export interface PreviewGroupNode {
  children: PreviewNode[];
  id: string;
  name: string;
  type: 'group';
}

export type PreviewNode = PreviewGroupNode | PreviewStreamNode;

export interface PreviewPresetStream {
  id: string;
  name: string;
}

export interface PreviewPreset {
  active: boolean;
  id: string;
  layout: string;
  mode: string;
  name: string;
  slots: Record<string, null | PreviewPresetStream>;
  user_id: string;
}

export interface PreviewDraft {
  active: boolean;
  layout: string;
  mode: string;
  name: string;
  slots: Record<string, null | string>;
}

export interface PreviewMap {
  name: Record<string, string>;
}

export const getPreviewTree = () => backend.get<PreviewGroupNode>(PREVIEW_TREE_PATH);

export const getPresetMap = () =>
  backend.get<PreviewMap>(PREVIEW_MAP_PATH, { params: { columns: PREVIEW_MAP_COLUMNS } });

export const getActivePreset = () => backend.get<PreviewPreset>(PREVIEW_ACTIVE_PATH);

export const getPreset = (presetId: string) =>
  backend.get<PreviewPreset>(PREVIEW_ITEM_PATH.replace('{preset_id}', presetId));

export const createPreset = (body: PreviewDraft) => backend.post<PreviewPreset>(PREVIEW_PATH, body);

export const updatePreset = (presetId: string, body: PreviewDraft) =>
  backend.request<PreviewPreset>(PREVIEW_ITEM_PATH.replace('{preset_id}', presetId), {
    data: body,
    method: 'PATCH',
  });
