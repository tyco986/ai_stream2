import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'Model',
    path: '/model',
    component: () => import('#/views/model/index.vue'),
    meta: {
      icon: 'lucide:box',
      order: 20,
      title: $t('page.model.title'),
    },
  },
];

export default routes;
