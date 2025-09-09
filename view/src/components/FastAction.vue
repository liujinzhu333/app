<template>
  <div>
    <button @click="handleClick">打开窗口</button>
  </div>
</template>

<script setup lang="ts">
  import {} from 'vue'
  async function handleClick() {
    console.log(window.api)
    const res = await window.api.getList({table: 'todos'})
    console.log(res)
  }
</script>

<style lang="stylus" scoped>
</style>
