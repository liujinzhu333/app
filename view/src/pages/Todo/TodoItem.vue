<template>
  <div class="todo-item">
    <el-checkbox v-model="data.completed">{{ data.title }}</el-checkbox>
  </div>
</template>
<script setup lang="ts">
  import {} from 'vue'

  const emit = defineEmits(['change'])
  const props = defineProps({
    data: {
      type: Object,
      required: true
    }
  })
</script>
<style scoped>
.todo-item {
  width: 100%;
  padding: 3px 5px;
  border-radius: 8px;
  background-color: #fff;
}

</style>
