import {
  VXE_GRID_CELL_DUPLICATE_CLASS,
  VXE_GRID_CELL_INVALID_CLASS,
} from '#/utils/vxeGrid/constants';

export type StreamRequiredField = 'name' | 'url';

export type StreamCellIssue = 'duplicate' | 'empty';

type StreamRequiredCells = {
  id?: string;
  invalid?: Record<StreamRequiredField, StreamCellIssue | undefined>;
  name: string;
  url: string;
};

const STREAM_CELL_ISSUE_CLASS: Record<StreamCellIssue, string> = {
  duplicate: VXE_GRID_CELL_DUPLICATE_CLASS,
  empty: VXE_GRID_CELL_INVALID_CLASS,
};

const fieldIssue = (
  value: string,
  copies: number,
  taken: Record<string, string> | undefined,
  skipId: string | undefined,
) => {
  const text = value.trim();
  const owner = taken?.[text];
  const issue: StreamCellIssue | undefined = !text
    ? 'empty'
    : copies > 1 || (owner !== undefined && owner !== skipId)
      ? 'duplicate'
      : undefined;
  return issue;
};

export const markStreamRequiredInvalid = (
  rows: StreamRequiredCells[],
  takenNames?: Record<string, string>,
  takenUrls?: Record<string, string>,
) => {
  const names: Record<string, number> = {};
  const urls: Record<string, number> = {};
  for (const row of rows) {
    const name = row.name.trim();
    const url = row.url.trim();
    names[name] = (names[name] ?? 0) + 1;
    urls[url] = (urls[url] ?? 0) + 1;
  }
  for (const row of rows) {
    row.invalid = {
      name: fieldIssue(row.name, names[row.name.trim()] ?? 0, takenNames, row.id),
      url: fieldIssue(row.url, urls[row.url.trim()] ?? 0, takenUrls, row.id),
    };
  }
  return rows.every((row) => !row.invalid?.name && !row.invalid?.url);
};

export const streamRequiredFieldChanged = (
  row: StreamRequiredCells,
  field: StreamRequiredField,
) => {
  const current = row.invalid;
  const next: StreamCellIssue | undefined = !row[field].trim()
    ? 'empty'
    : current?.[field] === 'empty'
      ? undefined
      : current?.[field];
  const changed = Boolean(current && current[field] !== next);
  current && (current[field] = next);
  return changed;
};

export const streamRequiredCellClassName = (params: {
  column: { field?: string };
  row: StreamRequiredCells;
}) => {
  const issue = params.row.invalid?.[params.column.field as StreamRequiredField];
  return (issue && STREAM_CELL_ISSUE_CLASS[issue]) || '';
};
