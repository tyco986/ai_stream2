import { MODEL_UNAVAILABLE } from '#/constants/model_const';
import {
  VXE_GRID_CELL_DISABLED_CLASS,
  VXE_GRID_CELL_DUPLICATE_CLASS,
  VXE_GRID_CELL_INVALID_CLASS,
} from '#/utils/vxeGrid/constants';

export type ModelRequiredField =
  | 'batch_mode'
  | 'batch_size'
  | 'conf'
  | 'device'
  | 'iou'
  | 'max_det'
  | 'name'
  | 'node'
  | 'opt_level'
  | 'precision'
  | 'size'
  | 'type';

export type ModelCellIssue = 'duplicate' | 'empty';

type ModelRequiredCells = {
  invalid?: Partial<Record<ModelRequiredField, ModelCellIssue | undefined>>;
} & Record<ModelRequiredField, string>;

const MODEL_CELL_ISSUE_CLASS: Record<ModelCellIssue, string> = {
  duplicate: VXE_GRID_CELL_DUPLICATE_CLASS,
  empty: VXE_GRID_CELL_INVALID_CLASS,
};

const MODEL_GATED_FIELDS = new Set<string>([
  'batch_mode',
  'batch_size',
  'conf',
  'device',
  'iou',
  'max_det',
  'opt_level',
  'precision',
  'size',
  'source',
]);

const MODEL_NUMERIC_FIELDS = new Set<ModelRequiredField>([
  'batch_size',
  'conf',
  'device',
  'iou',
  'max_det',
  'opt_level',
]);

const blank = (value: string, numeric: boolean) => {
  const text = value.trim();
  const missing = text !== MODEL_UNAVAILABLE && (!text || (numeric && Number.isNaN(Number(text))));
  return missing;
};

const fieldReady = (field: ModelRequiredField, node: string, type: string) =>
  field === 'name' || field === 'node' || (field === 'type' ? Boolean(node.trim()) : Boolean(type.trim()));

const fieldIssue = (
  field: ModelRequiredField,
  value: string,
  node: string,
  type: string,
  copies: number,
  taken: Record<string, string> | undefined,
) => {
  const text = value.trim();
  const owner = taken?.[text];
  const nameIssue: ModelCellIssue | undefined = blank(value, false)
    ? 'empty'
    : copies > 1 || owner !== undefined
      ? 'duplicate'
      : undefined;
  const issue = fieldReady(field, node, type)
    ? field === 'name'
      ? nameIssue
      : blank(value, MODEL_NUMERIC_FIELDS.has(field))
        ? 'empty'
        : undefined
    : undefined;
  return issue;
};

export const markModelRequiredInvalid = (
  rows: ModelRequiredCells[],
  takenNames?: Record<string, string>,
) => {
  const names: Record<string, number> = {};
  for (const row of rows) {
    const name = row.name.trim();
    names[name] = (names[name] ?? 0) + 1;
  }
  for (const row of rows) {
    row.invalid = {
      batch_mode: fieldIssue('batch_mode', row.batch_mode, row.node, row.type, 0, takenNames),
      batch_size: fieldIssue('batch_size', row.batch_size, row.node, row.type, 0, takenNames),
      conf: fieldIssue('conf', row.conf, row.node, row.type, 0, takenNames),
      device: fieldIssue('device', row.device, row.node, row.type, 0, takenNames),
      iou: fieldIssue('iou', row.iou, row.node, row.type, 0, takenNames),
      max_det: fieldIssue('max_det', row.max_det, row.node, row.type, 0, takenNames),
      name: fieldIssue('name', row.name, row.node, row.type, names[row.name.trim()] ?? 0, takenNames),
      node: fieldIssue('node', row.node, row.node, row.type, 0, takenNames),
      opt_level: fieldIssue('opt_level', row.opt_level, row.node, row.type, 0, takenNames),
      precision: fieldIssue('precision', row.precision, row.node, row.type, 0, takenNames),
      size: fieldIssue('size', row.size, row.node, row.type, 0, takenNames),
      type: fieldIssue('type', row.type, row.node, row.type, 0, takenNames),
    };
  }
  const valid = rows.every((row) =>
    !row.invalid?.name &&
    !row.invalid?.node &&
    !row.invalid?.type &&
    !row.invalid?.batch_size &&
    !row.invalid?.batch_mode &&
    !row.invalid?.size &&
    !row.invalid?.precision &&
    !row.invalid?.opt_level &&
    !row.invalid?.device &&
    !row.invalid?.max_det &&
    !row.invalid?.conf &&
    !row.invalid?.iou,
  );
  return valid;
};

export const modelRequiredFieldChanged = (
  row: ModelRequiredCells,
  field: ModelRequiredField,
) => {
  const current = row.invalid;
  const next: ModelCellIssue | undefined = fieldReady(field, row.node, row.type)
    ? blank(row[field], MODEL_NUMERIC_FIELDS.has(field))
      ? 'empty'
      : current?.[field] === 'empty'
        ? undefined
        : current?.[field]
    : undefined;
  const changed = Boolean(current && current[field] !== next);
  current && (current[field] = next);
  return changed;
};

export const modelRequiredCellClassName = (params: {
  column: { field?: string };
  row: ModelRequiredCells;
}) => {
  const field = params.column.field;
  const value = field ? params.row[field as ModelRequiredField] : undefined;
  const nodeOpen = Boolean(params.row.node.trim());
  const typeOpen = Boolean(params.row.type.trim());
  const disabled = field === 'type'
    ? !nodeOpen
    : Boolean(field && MODEL_GATED_FIELDS.has(field) && (!nodeOpen || !typeOpen || value === MODEL_UNAVAILABLE));
  const issue = params.row.invalid?.[field as ModelRequiredField];
  const className = disabled ? VXE_GRID_CELL_DISABLED_CLASS : (issue && MODEL_CELL_ISSUE_CLASS[issue]) || '';
  return className;
};
