import type { ModalSizeVarKey } from './constants';

import { MODAL_PERCENT_BASE, MODAL_SIZE_VAR_KEYS } from './constants';

export type ModalAxisSize = {
  min: number;
  percent: number;
};

export type ModalSize = {
  horizontal: ModalAxisSize;
  vertical: ModalAxisSize;
};

export type ModalSizeWithFixedHeight = {
  horizontal: ModalAxisSize;
  vertical: number;
};

const withinContainer = (length: number, container: number) =>
  Math.min(Math.max(0, container), length);

const axisLength = (axis: ModalAxisSize, container: number) => {
  const room = Math.max(0, container);
  const length = withinContainer(
    Math.max(axis.min, Math.floor((room * axis.percent) / MODAL_PERCENT_BASE)),
    room,
  );
  return length;
};

export const modalSize = (size: ModalSize, container: { height: number; width: number }) => {
  const sized = {
    height: axisLength(size.vertical, container.height),
    width: axisLength(size.horizontal, container.width),
  };
  return sized;
};

export const modalSizeWithFixedHeight = (
  size: ModalSizeWithFixedHeight,
  container: { height: number; width: number },
) => {
  const sized = {
    height: withinContainer(size.vertical, container.height),
    width: axisLength(size.horizontal, container.width),
  };
  return sized;
};

export const modalSizeVar = (prefix: string, key: ModalSizeVarKey) => `--${prefix}-modal-${key}`;

export const modalSizeClass = (prefix: string) =>
  `h-[var(${modalSizeVar(prefix, 'height')})]! max-h-none! w-[var(${modalSizeVar(prefix, 'width')})]! max-w-none!`;

export const applyModalSize = (prefix: string, sized: { height: number; width: number }) => {
  const root = document.documentElement.style;
  root.setProperty(modalSizeVar(prefix, 'width'), `${sized.width}px`);
  root.setProperty(modalSizeVar(prefix, 'height'), `${sized.height}px`);
};

export const clearModalSize = (prefix: string) => {
  const root = document.documentElement.style;
  for (const key of MODAL_SIZE_VAR_KEYS) {
    root.removeProperty(modalSizeVar(prefix, key));
  }
};
