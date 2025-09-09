<template>
  <div class="todo">
    <todo-item
      v-for="item in dataList"
      :data="item"
    />
  </div>
</template>
<script setup lang="ts">
  import { ref } from 'vue'
  import TodoItem from './TodoItem.vue'
  import { useRoute } from 'vue-router'
  const route = useRoute()

  const dataList = ref([])
  async function getList() {
    dataList.value = await window.api.getList({table: route.params.table as string})
  }
  getList()

</script>
<style scoped>
.todo{
  width: 100%;
  padding: 10px;
}
</style>
