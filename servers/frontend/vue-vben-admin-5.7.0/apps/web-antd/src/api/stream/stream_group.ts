import { backend } from '#/api/backend';
import {
  STREAM_GROUP_CANDIDATES_PATH,
  STREAM_GROUP_CREATE_PATH,
  STREAM_GROUP_MEMBERS_PATH,
  STREAM_GROUP_PATH,
  STREAM_GROUP_TREE_PATH,
} from '#/constants/stream_group_tree_const';

export type StreamGroupRaw =
  | {
      children: StreamGroupRaw[];
      id: string;
      name: string;
      type: 'group';
    }
  | {
      id: string;
      mount: boolean;
      name: string;
      record: boolean;
      status: 'offline' | 'online';
      type: 'stream';
    };

export interface StreamGroupRecord {
  id: string;
  name: string;
  parent_id: null | string;
}

export interface StreamGroupMember {
  group_id: string;
  group_name: string;
  id: string;
  name: string;
}

export const getStreamGroupTree = () => backend.get<StreamGroupRaw>(STREAM_GROUP_TREE_PATH);

export const createStreamGroup = (parentGroupId: string, name: string) =>
  backend.post<StreamGroupRecord>(
    STREAM_GROUP_CREATE_PATH.replace('{parent_group_id}', parentGroupId),
    { name },
  );

export const updateStreamGroup = (
  groupId: string,
  body: { name: string; parent_id: string },
) =>
  backend.request<StreamGroupRecord>(STREAM_GROUP_PATH.replace('{group_id}', groupId), {
    data: body,
    method: 'PATCH',
  });

export const deleteStreamGroup = (groupId: string) =>
  backend.delete<StreamGroupRaw>(STREAM_GROUP_PATH.replace('{group_id}', groupId));

export const listStreamGroupMembers = (groupId: string) =>
  backend.get<StreamGroupMember[]>(STREAM_GROUP_MEMBERS_PATH.replace('{group_id}', groupId));

export const listStreamGroupCandidates = (groupId: string) =>
  backend.get<StreamGroupMember[]>(
    STREAM_GROUP_CANDIDATES_PATH.replace('{group_id}', groupId),
  );

export const setStreamGroupMembers = (groupId: string, streamIds: string[]) =>
  backend.put<StreamGroupRaw>(STREAM_GROUP_MEMBERS_PATH.replace('{group_id}', groupId), {
    stream_ids: streamIds,
  });
