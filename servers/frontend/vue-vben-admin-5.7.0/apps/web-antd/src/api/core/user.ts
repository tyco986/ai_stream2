import type { UserInfo } from '@vben/types';

import { backend } from '#/api/backend';
import { AUTH_ME_PATH } from '#/constants/auth_const';

interface MeUser {
  group_name: null | string;
  id: string;
  username: string;
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  const data = await backend.get<MeUser>(AUTH_ME_PATH);
  const userInfo: UserInfo = {
    avatar: '',
    desc: '',
    homePath: '',
    realName: data.username,
    roles: data.group_name ? [data.group_name] : [],
    token: '',
    userId: data.id,
    username: data.username,
  };
  return userInfo;
}
