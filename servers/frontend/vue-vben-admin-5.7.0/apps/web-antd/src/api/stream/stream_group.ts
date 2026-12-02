import { backend } from '#/api/backend';
import {
  STREAM_GROUP_CANDIDATES_PATH,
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

const groupPath = (groupId: string) => `${STREAM_GROUP_PATH}/${groupId}`;

export const getStreamGroupTree = () => backend.get<StreamGroupRaw>(STREAM_GROUP_TREE_PATH);

export const createStreamGroup = (parentGroupId: string, name: string) =>
  backend.post<StreamGroupRecord>(groupPath(parentGroupId), { name });

export const updateStreamGroup = (
  groupId: string,
  body: { name: string; parent_id: string },
) =>
  backend.request<StreamGroupRecord>(groupPath(groupId), {
    data: body,
    method: 'PATCH',
  });

export const deleteStreamGroup = (groupId: string) =>
  backend.delete<StreamGroupRaw>(groupPath(groupId));

export const listStreamGroupMembers = (groupId: string) =>
  backend.get<StreamGroupMember[]>(`${groupPath(groupId)}/${STREAM_GROUP_MEMBERS_PATH}`);

export const listStreamGroupCandidates = (groupId: string) =>
  backend.get<StreamGroupMember[]>(`${groupPath(groupId)}/${STREAM_GROUP_CANDIDATES_PATH}`);

export const setStreamGroupMembers = (groupId: string, streamIds: string[]) =>
  backend.put<StreamGroupRaw>(`${groupPath(groupId)}/${STREAM_GROUP_MEMBERS_PATH}`, {
    stream_ids: streamIds,
  });
