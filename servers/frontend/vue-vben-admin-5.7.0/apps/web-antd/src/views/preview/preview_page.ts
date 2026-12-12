import type { InjectionKey } from 'vue';

export type PreviewPageApi = {
  saveAs: (name: string) => Promise<void>;
};

export const PREVIEW_PAGE: InjectionKey<PreviewPageApi> = Symbol('preview-page');
