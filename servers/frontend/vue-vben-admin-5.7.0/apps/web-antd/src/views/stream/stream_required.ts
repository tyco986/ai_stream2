import { VXE_GRID_CELL_INVALID_CLASS } from '#/utils/vxeGrid/constants';

export type StreamRequiredField = 'name' | 'url';

type StreamRequiredCells = {
  invalid?: Record<StreamRequiredField, boolean>;
  name: string;
  url: string;
};

export const markStreamRequiredInvalid = (rows: StreamRequiredCells[]) => {
  for (const row of rows) {
    row.invalid = { name: !row.name.trim(), url: !row.url.trim() };
  }
  return rows.every((row) => !row.invalid?.name && !row.invalid?.url);
};

export const streamRequiredFieldChanged = (row: StreamRequiredCells, field: StreamRequiredField) => {
  const current = row.invalid;
  const next = !row[field].trim();
  const changed = Boolean(current && current[field] !== next);
  current && (current[field] = next);
  return changed;
};

export const streamRequiredCellClassName = (params: {
  column: { field?: string };
  row: StreamRequiredCells;
}) =>
  (params.row.invalid?.[params.column.field as StreamRequiredField] &&
    VXE_GRID_CELL_INVALID_CLASS) ||
  '';
