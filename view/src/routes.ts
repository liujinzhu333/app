import { createMemoryHistory, createRouter } from 'vue-router'


import DataBase from './pages/DataBase/index.vue';
import DataBaseManage from './pages/DataBase/DataBase.vue';
import TableInfo from './pages/DataBase/TableInfo.vue';

const routes = [
  { path: '/', name: 'home', component: DataBase },
  { path: '/database', name: 'database', component: DataBaseManage },
  { path: '/table/:table', name: 'tableInfo', component: TableInfo },
]

const router = createRouter({
  history: createMemoryHistory(),
  routes,
})
export default router