import type { ModalAlign, ModalPlacement, ModalPlacementVarKey } from './constants';

import { MODAL_PLACEMENT_VAR_KEYS } from './constants';

export const modalPlacementVar = (prefix: string, key: ModalPlacementVarKey) =>
  `--${prefix}-modal-${key}`;

export const modalPlacementClass = (prefix: string) =>
  `inset-x-auto! right-auto! mx-0! left-[var(${modalPlacementVar(prefix, 'left')})]! top-[var(${modalPlacementVar(prefix, 'top')})]! transform-[translate(var(${modalPlacementVar(prefix, 'tx')}),var(${modalPlacementVar(prefix, 'ty')}))]!`;

const modalAxisPlacement = (align: ModalAlign, offset: number) => ({
  position: align === 'start' ? `${offset}px` : align === 'center' ? '50%' : '100%',
  shift:
    align === 'start'
      ? '0px'
      : align === 'center'
        ? `calc(-50% + ${offset}px)`
        : `calc(-100% + ${offset}px)`,
});

export const applyModalPlacement = (prefix: string, placement: ModalPlacement) => {
  const horizontal = modalAxisPlacement(placement.horizontal.align, placement.horizontal.offset);
  const vertical = modalAxisPlacement(placement.vertical.align, placement.vertical.offset);
  const root = document.documentElement.style;
  root.setProperty(modalPlacementVar(prefix, 'left'), horizontal.position);
  root.setProperty(modalPlacementVar(prefix, 'top'), vertical.position);
  root.setProperty(modalPlacementVar(prefix, 'tx'), horizontal.shift);
  root.setProperty(modalPlacementVar(prefix, 'ty'), vertical.shift);
};

export const clearModalPlacement = (prefix: string) => {
  const root = document.documentElement.style;
  for (const key of MODAL_PLACEMENT_VAR_KEYS) {
    root.removeProperty(modalPlacementVar(prefix, key));
  }
};
