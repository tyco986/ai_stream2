import { PERCENT_BASE } from './constants';

export interface ColumnWidthSpec {
  min: number;
  percent: number;
}

interface WidthPart<K extends PropertyKey> {
  key: K;
  remainder: number;
  width: number;
}

const widthPart = <K extends PropertyKey>(
  key: K,
  percent: number,
  remainingWidth: number,
  remainingPercent: number,
): WidthPart<K> => {
  const quota = remainingWidth * percent;
  const part = {
    key,
    remainder: quota % remainingPercent,
    width: Math.floor(quota / remainingPercent),
  };
  return part;
};

export const columnWidths = <T extends Record<string, ColumnWidthSpec>>(
  columns: T,
  containerWidth: number,
): { [K in keyof T]: number } => {
  const keys = Object.keys(columns) as (keyof T)[];
  const percentTotal = keys.reduce((sum, key) => sum + columns[key].percent, 0);
  if (percentTotal !== PERCENT_BASE) {
    throw new Error(`column percents sum to ${percentTotal}`);
  }
  const totalWidth = Math.max(0, Math.floor(containerWidth));
  const widths = {} as { [K in keyof T]: number };
  for (const key of keys) {
    widths[key] = columns[key].min;
  }
  const minSum = keys.reduce((sum, key) => sum + widths[key], 0);
  const pinned = new Set<keyof T>();
  let open = totalWidth > minSum ? [...keys] : [];
  for (let round = 0; round < keys.length && open.length > 0; round += 1) {
    const remainingPercent = open.reduce((sum, key) => sum + columns[key].percent, 0);
    const pinnedWidth = [...pinned].reduce((sum, key) => sum + columns[key].min, 0);
    const remainingWidth = totalWidth - pinnedWidth;
    const belowMin = open.filter(
      (key) => remainingWidth * columns[key].percent < columns[key].min * remainingPercent,
    );
    for (const key of belowMin) {
      pinned.add(key);
    }
    const parts: WidthPart<keyof T>[] = [];
    if (belowMin.length === 0 && remainingPercent > 0) {
      for (const key of open) {
        parts.push(widthPart(key, columns[key].percent, remainingWidth, remainingPercent));
      }
    }
    let leftover = remainingWidth - parts.reduce((sum, part) => sum + part.width, 0);
    const ranked = [...parts].sort((left, right) => right.remainder - left.remainder);
    for (const part of ranked) {
      const bonus = leftover > 0 ? 1 : 0;
      widths[part.key] = part.width + bonus;
      leftover -= bonus;
    }
    open =
      belowMin.length === 0 || remainingPercent === 0
        ? []
        : keys.filter((key) => !pinned.has(key));
  }
  return widths;
};
