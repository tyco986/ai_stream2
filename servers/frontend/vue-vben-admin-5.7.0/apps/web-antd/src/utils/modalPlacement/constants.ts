export type ModalAlign = 'center' | 'end' | 'start';

export type ModalAxisPlacement = {
  align: ModalAlign;
  offset: number;
};

export type ModalPlacement = {
  horizontal: ModalAxisPlacement;
  vertical: ModalAxisPlacement;
};

export const MODAL_PERCENT_BASE = 100;

export const MODAL_PLACEMENT_VAR_KEYS = ['left', 'top', 'tx', 'ty'] as const;

export type ModalPlacementVarKey = (typeof MODAL_PLACEMENT_VAR_KEYS)[number];

export const MODAL_SIZE_VAR_KEYS = ['width', 'height'] as const;

export type ModalSizeVarKey = (typeof MODAL_SIZE_VAR_KEYS)[number];
