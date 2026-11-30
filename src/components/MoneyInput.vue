<template>
  <el-input
    :model-value="modelValue"
    placeholder="请输入金额，如 123456.00"
    @input="handleInput"
    @blur="handleBlur"
  >
    <template #append>元</template>
  </el-input>
</template>

<script setup>
import { isValidMoney, normalizeMoney } from '@/utils/money.js'

/**
 * 金额输入组件：只接受最多两位小数的数字，提交前规范化为两位小数字符串。
 * v-model 值为字符串，不用 JS 浮点数表示金额。
 */
const props = defineProps({
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

function handleInput(value) {
  // 输入过程中允许中间态（如 "12."），只拦明显非法字符
  if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
    emit('update:modelValue', value)
  }
}

function handleBlur() {
  if (props.modelValue && isValidMoney(props.modelValue)) {
    emit('update:modelValue', normalizeMoney(props.modelValue))
  }
}
</script>
