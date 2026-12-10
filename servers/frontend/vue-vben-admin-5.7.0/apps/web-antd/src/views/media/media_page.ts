import type { InjectionKey } from 'vue';

export type MediaPageApi = {
  reloadMedia: () => Promise<void>;
};

export const MEDIA_PAGE: InjectionKey<MediaPageApi> = Symbol('media-page');
