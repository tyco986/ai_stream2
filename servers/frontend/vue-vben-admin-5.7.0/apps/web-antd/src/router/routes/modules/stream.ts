import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'Stream',
    path: '/stream',
    component: () => import('#/views/stream/stream.vue'),
    meta: {
      icon: 'lucide:video',
      order: 10,
      title: $t('page.stream.title'),
    },
  },
];

export default routes;
