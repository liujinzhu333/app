<template>
  <el-table :data="tableData" style="width: 100%">
    <el-table-column
      v-for="column in config.tableColumn[table]"
      :label="column.label"
      :prop="column.prop"
    >
      <template #default="scope">
        <ShowData
          :data="scope.row[column.prop]"
          :prop="column.prop"
          :data-type="column.type"
          :is-edit="scope.row.isAdd"
        />
      </template>
    </el-table-column>
    <el-table-column align="right">
      <template #header>
        <el-button link size="small"
          :icon="CirclePlus"
         @click="openModal"/>
        <!-- <el-input v-model="search" size="small" placeholder="Type to search" /> -->
      </template>
      <template #default="scope">
        <el-button link size="small"
          :icon="Edit"
         @click="handleEdit(scope.$index, scope.row)"/>
        <el-button
          link
          size="small"
          type="danger"
          :icon="Delete"
          @click="handleDelete(scope.$index, scope.row)"
        />
      </template>
    </el-table-column>
  </el-table>
  <el-dialog v-model="dialogVisible" fullscreen>
    <el-form :model="form" label-width="auto" style="max-width: 600px">
      <el-form-item
        v-for="column in config.tableColumn[table]"
        :key="column.prop"
        :label="column.label"
      >
        <CustomFormItem
          v-model="form[column.prop]"
          :prop="column.prop"
          :data-type="column.type"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAdd">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
  import { computed, ref } from 'vue'
  import {
    Delete,
    Edit,
    CirclePlus,
  } from '@element-plus/icons-vue'
  import ShowData from './ShowData.vue'
  import CustomFormItem from './CustomFormItem.vue'
  import { config } from '../config/config'
  const props = defineProps({
    table: {
      type: String,
      required: true
    },
  })
  const tableData = ref([])
  const dialogVisible = ref(false)
  const form = ref({})
  async function getList() {
    tableData.value = await window.api.getList({table: props.table})
  }
  async function handleAdd() {
    if (form.value.id) {
      await window.api.updateItem({
        table: props.table,
        ...form.value,
      })
    } else {
      await window.api.createItem({
        table: props.table,
        ...form.value,
      })
    }
    dialogVisible.value = false
    getList()
    
  }
  async function openModal() {
    dialogVisible.value = true
  }
  async function handleEdit(index, row) {
    dialogVisible.value = true
    form.value = {...row}
  }
  async function handleDelete(index, row) {
    await window.api.deleteItem({table: props.table, id: row.id})
    getList()
  }
  getList()
</script>
<style lang="stylus" scoped>
</style>
