import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'Preview',
    path: '/preview',
    component: () => import('#/views/preview/index.vue'),
    meta: {
      icon: 'lucide:eye',
      order: 60,
      title: $t('page.preview.title'),
    },
  },
];

export default routes;
