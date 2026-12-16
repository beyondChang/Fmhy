<script setup lang="ts">
import Field from './CardField.vue'
import InputField from './InputField.vue'
import ToggleIndexes from './ToggleIndexes.vue'
import ToggleStarred from './ToggleStarred.vue'
</script>

<template>
  <div
    class="bg-$vp-c-bg hover:bg-$vp-c-bg/40 border-$vp-c-default-soft hover:border-primary transition-border relative z-0 rounded-lg border-2 border-solid p-5 duration-500"
  >
    <div class="align-center mb-4 flex justify-between">
      <div class="text-$vp-c-text-1 lh-relaxed text-sm font-bold">
        表情符号图例
      </div>
    </div>
    <Field icon="i-twemoji-globe-with-meridians">索引</Field>
    <Field icon="i-twemoji-repeat-button">分区链接</Field>
    <Field icon="i-twemoji-star">推荐</Field>
    <div class="align-center mb-4 mt-4 flex justify-between">
      <div class="text-$vp-c-text-1 lh-relaxed text-sm font-bold">选项</div>
    </div>
    <InputField id="toggle-starred" label="仅显示收藏">
      <template #display>
        <ToggleStarred />
      </template>
    </InputField>
    <InputField id="toggle-indexes" label="仅显示索引">
      <template #display>
        <ToggleIndexes />
      </template>
    </InputField>
  </div>
</template>
