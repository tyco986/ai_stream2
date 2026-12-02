import { backend } from '#/api/backend';
import { STREAM_BATCH_PATHS, STREAM_LIST_PATH } from '#/constants/stream_const';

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
  group_id: string;
  name: string;
  url: string;
}

export interface StreamListQuery {
  group_id: string;
  page: number;
  page_size: number;
  search?: string;
  stream_id?: string;
}

export const listStreams = (params: StreamListQuery) =>
  backend.get<StreamList>(STREAM_LIST_PATH, { params });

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
  backend.request<StreamRecord>(`${STREAM_LIST_PATH}/${streamId}`, {
    data: body,
    method: 'PATCH',
  });

export const deleteStream = (streamId: string) =>
  backend.delete<StreamRecord>(`${STREAM_LIST_PATH}/${streamId}`);

export const probeStream = (streamId: string) =>
  backend.post<StreamRecord>(`${STREAM_LIST_PATH}/${streamId}/probe`);
