import { backend } from '#/api/backend';
import { STREAM_CREATE_PROBE_PATH } from '#/constants/stream_create_const';
import {
  STREAM_BATCH_PATHS,
  STREAM_LIST_PATH,
  STREAM_MAP_PATH,
  STREAM_PATH,
  STREAM_PROBE_PATH,
} from '#/constants/stream_const';

export interface StreamRecord {
  fps: null | number;
  group_id: string;
  group_name: null | string;
  height: null | number;
  id: string;
  mount: boolean;
  name: string;
  probed_at: null | string;
  record: boolean;
  status: 'offline' | 'online';
  url: string;
  width: null | number;
}

export interface StreamList {
  items: StreamRecord[];
  page: number;
  page_size: number;
  total: number;
}

export interface StreamWrite {
  fps?: null | number;
  group_id: string;
  height?: null | number;
  name: string;
  probed_at?: null | string;
  status?: 'offline' | 'online' | null;
  url: string;
  width?: null | number;
}

export interface RtspProbe {
  fps: null | number;
  height: null | number;
  probed_at: string;
  status: string;
  width: null | number;
}

export interface StreamListQuery {
  group_id: string;
  page: number;
  page_size: number;
  search?: string;
  stream_id?: string;
}

export type StreamMap = Record<string, Record<string, string>>;

export const listStreams = (params: StreamListQuery) =>
  backend.get<StreamList>(STREAM_LIST_PATH, { params });

export const listStreamsMap = (columns?: string) =>
  backend.get<StreamMap>(STREAM_MAP_PATH, {
    params: columns ? { columns } : undefined,
  });

export const createStreams = (items: StreamWrite[]) =>
  backend.post(STREAM_BATCH_PATHS.create, { items });

export const removeStreams = (ids: string[]) =>
  backend.post(STREAM_BATCH_PATHS.remove, { ids });

export const probeStreams = (ids: string[]) =>
  backend.post(STREAM_BATCH_PATHS.probe, { ids });

export const recordStreams = (ids: string[]) =>
  backend.post(STREAM_BATCH_PATHS.record, { ids });

export const unrecordStreams = (ids: string[]) =>
  backend.post(STREAM_BATCH_PATHS.unrecord, { ids });

export const mountStreams = (ids: string[]) =>
  backend.post(STREAM_BATCH_PATHS.mount, { ids });

export const unmountStreams = (ids: string[]) =>
  backend.post(STREAM_BATCH_PATHS.unmount, { ids });

export const updateStream = (streamId: string, body: StreamWrite) =>
  backend.request<StreamRecord>(STREAM_PATH.replace('{stream_id}', streamId), {
    data: body,
    method: 'PATCH',
  });

export const deleteStream = (streamId: string) =>
  backend.delete<StreamRecord>(STREAM_PATH.replace('{stream_id}', streamId));

export const probeStream = (streamId: string) =>
  backend.post<StreamRecord>(STREAM_PROBE_PATH.replace('{stream_id}', streamId));

export const probeRtsp = (urls: string[]) =>
  backend.post<Record<string, RtspProbe>>(STREAM_CREATE_PROBE_PATH, { urls });
