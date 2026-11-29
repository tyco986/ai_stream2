import { VXE_GRID_SELECTOR } from './constants';

export const gridContentElement = (root: HTMLElement | undefined): HTMLElement | null => {
  const element = root?.querySelector<HTMLElement>(VXE_GRID_SELECTOR) ?? null;
  return element;
};
