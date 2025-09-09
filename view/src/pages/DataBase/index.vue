<template>
  <DataBase />
</template>
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import DataBase from './DataBase.vue'
  import CustomTable from '../../components/CustomTable.vue'
  const route = useRoute()
  const router = useRouter()
  
  const activeTab = ref('database')
  const tabs = [
    { name: 'database', title: 'Database', routeName: 'database' },
    { name: 'todos', title: 'Todos', routeName: 'tableInfo' },
  ]
  function removeTab(targetName: string) {
    // const tabsIndex = tabs.findIndex(tab => tab.name === targetName)
    // tabs.splice(tabsIndex, 1)
    // if (activeTab.value === targetName) {
    //   const nextTab = tabs[tabsIndex] || tabs[tabsIndex - 1]
    //   if (nextTab) {
    //     activeTab.value = nextTab.name
    //     if (nextTab.name === 'database') {
    //       router.push('/')
    //     } else {
    //       router.push(`/table/${nextTab.name}`)
    //     }
    //   } else {
    //     activeTab.value = ''
    //     router.push('/')
    //   }
    // }
  }
</script>
<style lang="stylus" scoped>
</style>
