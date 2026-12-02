export const ALL_GROUP_ID = '00000000-0000-4000-8000-000000000001';

export const STREAM_GROUP_PATH = '/backend/streams/groups';

export const STREAM_GROUP_TREE_PATH = '/backend/streams/groups/tree';

export const STREAM_GROUP_MEMBERS_PATH = 'members';

export const STREAM_GROUP_CANDIDATES_PATH = 'candidates';

export const STREAM_GROUP_TREE_WIDTH = 240;

export const STREAM_GROUP_MENU_ACTIONS = [
  { allEnabled: true, key: 'createGroup' },
  { allEnabled: false, key: 'editGroup' },
  { allEnabled: false, key: 'deleteGroup' },
] as const;
