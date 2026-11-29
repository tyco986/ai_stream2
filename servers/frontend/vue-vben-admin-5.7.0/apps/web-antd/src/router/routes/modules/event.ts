import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'Event',
    path: '/event',
    component: () => import('#/views/event/index.vue'),
    meta: {
      icon: 'lucide:bell',
      order: 40,
      title: $t('page.event.title'),
    },
  },
];

export default routes;
