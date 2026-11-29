import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'Pipeline',
    path: '/pipeline',
    component: () => import('#/views/pipeline/index.vue'),
    meta: {
      icon: 'lucide:git-branch',
      order: 30,
      title: $t('page.pipeline.title'),
    },
  },
];

export default routes;
