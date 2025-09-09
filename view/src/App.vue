<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
function handleBack() {
  router.back()
}

</script>

<template>
  <el-button @click="handleBack">返回</el-button>
  <RouterView/>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
