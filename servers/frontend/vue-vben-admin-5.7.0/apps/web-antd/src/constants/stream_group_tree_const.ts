export const ALL_GROUP_ID = '00000000-0000-4000-8000-000000000001';

export const STREAM_GROUP_PATH = '/backend/streams/groups/{group_id}';

export const STREAM_GROUP_CREATE_PATH = '/backend/streams/groups/{parent_group_id}';

export const STREAM_GROUP_TREE_PATH = '/backend/streams/groups/tree';

export const STREAM_GROUP_MEMBERS_PATH = '/backend/streams/groups/{group_id}/members';

export const STREAM_GROUP_CANDIDATES_PATH = '/backend/streams/groups/{group_id}/candidates';

export const STREAM_GROUP_TREE_WIDTH = 240;

export const STREAM_GROUP_TREE_ROW_HEIGHT = 25;

export const STREAM_GROUP_MENU_ACTIONS = [
  { allEnabled: true, key: 'createGroup' },
  { allEnabled: false, key: 'editGroup' },
  { allEnabled: false, key: 'deleteGroup' },
] as const;
