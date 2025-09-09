<template>
  <!-- <CustomTable
    :data="filterTableData"
    :columns="config.tableColumn.table"
  /> -->
  <el-table :data="filterTableData" style="width: 100%">
    <el-table-column
      v-for="column in config.tableColumn.table"
      :label="column.label"
      :prop="column.prop"
    >
      <template #default="scope">
        <TableTd :data="scope.row[column.prop]" :is-edit="scope.row.isAdd" />
      </template>
    </el-table-column>
    <el-table-column align="right">
      <template #header>
        <el-button link size="small"
          :icon="CirclePlus"
         @click="handleAdd"/>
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
    <span>It's a fullscreen Dialog</span>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="dialogVisible = false">
          Confirm
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import {
  Delete,
  Edit,
  CirclePlus,
} from '@element-plus/icons-vue'
import TableTd from '../TableTd.vue'
import { config } from '../../config/config'
import { useRouter } from 'vue-router'
const router = useRouter()

interface User {
  date: string
  name: string
  address: string
}

const search = ref('')
const dialogVisible = ref(false)
const tableData = ref([])
const filterTableData = computed(() =>
  tableData.value.filter(
    (data) =>
      !search.value ||
      data.name.toLowerCase().includes(search.value.toLowerCase())
  )
)
const handleAdd = () => {
  dialogVisible.value = true
}
const handleEdit = (index: number, row: User) => {
  console.log(index, row)
  router.push(`/table/${row['table_name']}`)
}
const handleDelete = (index: number, row: User) => {
  console.log(index, row)
}
async function getList() {
  tableData.value = await window.api.getTableList()
}
getList()

</script>

<style lang="stylus" scoped>
</style>
