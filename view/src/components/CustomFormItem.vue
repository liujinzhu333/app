<template>
  <div style="width: 100%">
    <el-select v-if="props.dataType === 'select'" :model-value="localValue" @change="handleChange" style="width: 100%">
      <el-option
        v-for="item in config.selectOptions[props.prop]"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-input v-else :model-value="localValue" @input="handleChange"/>
  </div>
</template>
<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { config } from '../config/config'

  const emit = defineEmits(['update:modelValue'])
  const props = defineProps({
    modelValue: {
      type: null,
      required: true
    },
    prop: {
      type: String,
      required: true
    },
    dataType: {
      type: String,
      default: 'text'
    },
  })
  const localValue = ref(props.modelValue)

  function handleChange(value: string | number) {
    emit('update:modelValue', value)
  }

  watch(() => props.modelValue, (newVal) => {
    localValue.value = newVal
  })
</script>
<style lang="stylus" scoped>
</style>
