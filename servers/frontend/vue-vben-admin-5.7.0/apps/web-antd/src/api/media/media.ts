import { backend } from '#/api/backend';
import {
  MEDIA_BATCH_PATHS,
  MEDIA_CONTENT_PATH,
  MEDIA_DOWNLOAD_PATH,
  MEDIA_FILE_PATHS,
  MEDIA_FOLDER_PATHS,
  MEDIA_PUBLISH_ITEM_PATH,
  MEDIA_PUBLISH_PATH,
  MEDIA_UPLOAD_FILE_FIELD,
  MEDIA_UPLOAD_USER_FIELD,
  type MediaTab,
} from '#/constants/media_const';

export interface MediaRecord {
  codec: null | string;
  created_at: string;
  duration: null | string;
  folder: string;
  fps: null | number;
  height: null | number;
  id: string;
  md5: string;
  name: string;
  size: null | number;
  type: string;
  updated_at: string;
  user_id: string;
  width: null | number;
}

export interface MediaList {
  items: MediaRecord[];
  page: number;
  page_size: number;
  total: number;
}

export interface MediaFileQuery {
  date?: string;
  folder?: string;
  page: number;
  page_size: number;
  user_id?: string;
}

export interface MediaFolder {
  file_count: number;
  path: string;
  size: number;
  updated_at: null | string;
  user_id?: string;
}

export type MediaFolderMap = Record<string, MediaFolder>;

export interface MediaBatch {
  failed_count: number;
  failed_rows: unknown[];
  skipped_count: number;
  skipped_rows: unknown[];
  updated_count: number;
  updated_rows: MediaRecord[];
}

export type MediaPublishMap = Record<string, Record<string, unknown>>;

export interface MediaFileResponse {
  data: Blob;
  headers: Record<string, unknown>;
}

const mediaItemPath = (template: string, mediaId: string) => template.replace('{media_id}', mediaId);

export const listMediaFiles = (tab: MediaTab, params: MediaFileQuery) =>
  backend.get<MediaList>(MEDIA_FILE_PATHS[tab], { params });

export const listMediaFolders = (tab: MediaTab) => backend.get<MediaFolderMap>(MEDIA_FOLDER_PATHS[tab]);

export const removeMedia = (ids: string[]) =>
  backend.post<MediaBatch>(MEDIA_BATCH_PATHS.remove, { ids });

export const removeMediaFolders = (folders: string[]) =>
  backend.post<MediaBatch>(MEDIA_BATCH_PATHS.removeFolder, { folders });

export const uploadMedia = (userId: string, files: File[]) => {
  const body = new FormData();
  body.append(MEDIA_UPLOAD_USER_FIELD, userId);
  for (const file of files) {
    body.append(MEDIA_UPLOAD_FILE_FIELD, file);
  }
  const batch = backend.post<MediaBatch>(MEDIA_BATCH_PATHS.upload, body, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return batch;
};

const downloadRaw = (url: string, data?: unknown) =>
  backend.download<MediaFileResponse>(url, {
    data,
    method: data ? 'POST' : 'GET',
    responseReturn: 'raw',
  });

export const downloadMedia = (mediaId: string) => downloadRaw(mediaItemPath(MEDIA_DOWNLOAD_PATH, mediaId));

export const downloadMediaContent = (mediaId: string) => downloadRaw(mediaItemPath(MEDIA_CONTENT_PATH, mediaId));

export const downloadMediaFiles = (ids: string[]) => downloadRaw(MEDIA_BATCH_PATHS.download, { ids });

export const downloadMediaFolders = (folders: string[]) =>
  downloadRaw(MEDIA_BATCH_PATHS.downloadFolder, { folders });

export const listMediaPublish = () => backend.get<MediaPublishMap>(MEDIA_PUBLISH_PATH);

export const publishMedia = (mediaId: string) =>
  backend.post(mediaItemPath(MEDIA_PUBLISH_ITEM_PATH, mediaId));

export const unpublishMedia = (mediaId: string) =>
  backend.delete(mediaItemPath(MEDIA_PUBLISH_ITEM_PATH, mediaId));
