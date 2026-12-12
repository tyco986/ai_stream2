import { backend } from '#/api/backend';
import {
  MODEL_BATCH_PATHS,
  MODEL_BUILD_PATH,
  MODEL_LIST_PATH,
  MODEL_MAP_COLUMNS,
  MODEL_MAP_PATH,
  MODEL_NODES_PATH,
  MODEL_PATH,
  MODEL_STATUS_PATH,
  MODEL_TYPES_PATH,
  MODEL_UPLOAD_FIELD,
  MODEL_UPLOAD_PATH,
} from '#/constants/model_const';

export interface ModelRecord {
  batch_mode: string;
  batch_size: number;
  built_at: null | string;
  classes: null | string[];
  id: string;
  name: string;
  num_class: null | number;
  source_name: null | string;
  status: 'building' | 'built' | 'not_built';
  type: string;
}

export interface ModelList {
  items: ModelRecord[];
  page: number;
  page_size: number;
  total: number;
}

export interface ModelListQuery {
  page: number;
  page_size: number;
  search?: string;
}

export interface ModelWrite {
  batch_mode: string;
  batch_size: number;
  conf: null | number;
  device: number;
  iou: null | number;
  max_det: null | number;
  name: string;
  node: string;
  opt_level: number;
  precision: string;
  type: string;
}

export interface ModelBatch {
  failed_count: number;
  failed_rows: unknown[];
  skipped_count: number;
  skipped_rows: unknown[];
  updated_count: number;
  updated_rows: ModelRecord[];
}

export interface ModelStatus {
  built_at: null | string;
  classes: null | string[];
  id: string;
  num_class: null | number;
  status: ModelRecord['status'];
  version: null | string;
}

export interface ModelTypeOptions {
  batch_mode?: null | string[];
  opt_level?: null | number[];
  precision?: null | string[];
  size?: 'unavailable' | null | Record<string, { height: number; width: number }>;
}

export type ModelRecipeValue = 'unavailable' | null | number;

export interface ModelTypeRecipe {
  batch_mode: null | string;
  batch_size: null | number;
  conf: ModelRecipeValue;
  device: null | number;
  iou: ModelRecipeValue;
  max_det: ModelRecipeValue;
  opt_level: null | number;
  options: ModelTypeOptions;
  precision: null | string;
  source_suffixes: string[];
}

export type ModelTypes = Record<string, ModelTypeRecipe>;

export interface ModelNode {
  gpu: Record<string, { name: null | string }>;
  system: { name: string };
}

export type ModelNodes = Record<string, ModelNode>;

export type ModelMap = Record<string, Record<string, string>>;

const modelPath = (template: string, modelId: string) => template.replace('{model_id}', modelId);

export const listModels = (params: ModelListQuery) =>
  backend.get<ModelList>(MODEL_LIST_PATH, { params });

export const listModelsMap = (columns = MODEL_MAP_COLUMNS) =>
  backend.get<ModelMap>(MODEL_MAP_PATH, { params: { columns } });

export const listModelTypes = () => backend.get<ModelTypes>(MODEL_TYPES_PATH);

export const listModelNodes = () => backend.get<ModelNodes>(MODEL_NODES_PATH);

export const createModels = (items: ModelWrite[]) =>
  backend.post<ModelBatch>(MODEL_BATCH_PATHS.create, { items });

export const removeModels = (ids: string[]) =>
  backend.post<ModelBatch>(MODEL_BATCH_PATHS.remove, { ids });

export const deleteModel = (modelId: string) =>
  backend.delete<ModelRecord>(modelPath(MODEL_PATH, modelId));

export const uploadModel = (modelId: string, file: File) => {
  const body = new FormData();
  body.append(MODEL_UPLOAD_FIELD, file);
  const saved = backend.post<ModelRecord>(modelPath(MODEL_UPLOAD_PATH, modelId), body, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return saved;
};

export const buildModel = (modelId: string) =>
  backend.post<ModelRecord>(modelPath(MODEL_BUILD_PATH, modelId));

export const getModelStatus = (modelId: string) =>
  backend.get<ModelStatus>(modelPath(MODEL_STATUS_PATH, modelId));
