<template>
  <div>
    <el-input v-if="isEdit" v-model="localValue" size="small" @change="handleChange"/>
    <span v-else>
      {{ data }}
    </span>
  </div>
</template>
<script setup lang="ts">
  import { ref } from 'vue'
  const emit = defineEmits(['update:data'])
  const props = defineProps({
    isEdit: {
      type: Boolean,
      default: false
    },
    data: {
      type: String,
      required: true
    }
  })
  const localValue = ref(props.data)
  const handleChange = () => {
    emit('update:data', localValue.value)
  }
</script>
<style lang="stylus" scoped>
</style>
