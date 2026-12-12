import type { InjectionKey } from 'vue';

export type ModelPageApi = {
  reloadModels: () => Promise<void>;
};

export const MODEL_PAGE: InjectionKey<ModelPageApi> = Symbol('model-page');
