import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'Media',
    path: '/media',
    component: () => import('#/views/media/index.vue'),
    meta: {
      icon: 'lucide:film',
      order: 50,
      title: $t('page.media.title'),
    },
  },
];

export default routes;
