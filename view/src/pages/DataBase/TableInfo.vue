<template>
  <CustomTable
    :table="route.params.table"
  />
</template>

<script lang="ts" setup>
import CustomTable from '../../components/CustomTable.vue'
import { useRoute } from 'vue-router'
const route = useRoute()

</script>

<style lang="stylus" scoped>
</style>
