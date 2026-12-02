import { preferences } from '@vben/preferences';
import {
  authenticateResponseInterceptor,
  defaultResponseInterceptor,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@vben/request';
import { useAccessStore } from '@vben/stores';

import { message } from 'ant-design-vue';

import { refreshTokenApi } from '#/api/core';
import { useAuthStore } from '#/store';

class BackendClient {
  readonly client: RequestClient;

  constructor() {
    this.client = new RequestClient({
      baseURL: '',
      responseReturn: 'data',
    });
    this.client.addRequestInterceptor({
      fulfilled: (config) => {
        const accessStore = useAccessStore();
        config.headers.Authorization = this.formatToken(accessStore.accessToken);
        config.headers['Accept-Language'] = preferences.app.locale;
        return config;
      },
    });
    this.client.addResponseInterceptor(
      defaultResponseInterceptor({
        codeField: 'success',
        dataField: 'data',
        successCode: (code) => code === true,
      }),
    );
    this.client.addResponseInterceptor(
      authenticateResponseInterceptor({
        client: this.client,
        doReAuthenticate: () => this.reauthenticate(),
        doRefreshToken: () => this.refreshToken(),
        enableRefreshToken: preferences.app.enableRefreshToken,
        formatToken: (token) => this.formatToken(token),
      }),
    );
    this.client.addResponseInterceptor(
      errorMessageResponseInterceptor((msg, error) => this.showError(msg, error)),
    );
  }

  formatToken(token: null | string) {
    const value = token || null;
    return value;
  }

  async reauthenticate() {
    console.warn('Access token or refresh token is invalid or expired. ');
    const accessStore = useAccessStore();
    const authStore = useAuthStore();
    accessStore.setAccessToken(null);
    await (preferences.app.loginExpiredMode === 'modal' && accessStore.isAccessChecked
      ? accessStore.setLoginExpired(true)
      : authStore.logout());
  }

  async refreshToken() {
    const accessStore = useAccessStore();
    const resp = await refreshTokenApi();
    const newToken = resp.data;
    accessStore.setAccessToken(newToken);
    return newToken;
  }

  showError(msg: string, error: { response?: { data?: { error?: string; message?: string } } }) {
    const responseData = error?.response?.data ?? {};
    const errorMessage = responseData?.error ?? responseData?.message ?? '';
    message.error(errorMessage || msg);
  }
}

export const backend = new BackendClient().client;
