<template>
  <div>
    {{ showText }}
  </div>
</template>
<script setup lang="ts">
  import { computed } from 'vue'
  import { config } from '../config/config'

  const props = defineProps({
    data: {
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
  const showText = computed(() => {
    if (props.dataType === 'select') {
      const configItem = config.selectOptions[props.prop].find(item => item.value === props.data)
      return configItem ? configItem.label : props.data
    }
    return props.data
  })
      
</script>
<style lang="stylus" scoped>
</style>
