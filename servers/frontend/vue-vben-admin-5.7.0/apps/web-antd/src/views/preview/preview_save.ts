import type { VbenFormSchema } from '#/adapter/form';

import { z } from '#/adapter/form';
import { $t } from '#/locales';

export const previewSaveSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    componentProps: {
      placeholder: $t('preview.namePlaceholder'),
    },
    fieldName: 'name',
    label: $t('preview.name'),
    rules: z.string().min(1, { message: $t('preview.namePlaceholder') }),
  },
];
