<script setup lang="ts">
import Bookmarks from './Bookmarks.vue'
import Searchbar from './SearchBar.vue'

const isFocused = ref(false)
const handleFocusChange = (focused: boolean) => {
  isFocused.value = focused
}
</script>

<template>
  <div class="min-h-screen flex pt-48 justify-center p-4 transition-colors">
    <div class="w-full max-w-7xl space-y-8">
      <Searchbar @focus-change="handleFocusChange" />
      <Bookmarks :is-input-globally-focused="isFocused" />

      <div class="hidden sm:block space-y-2 text-sm text-text-2">
        <p>
          按
          <kbd class="kbd">/</kbd>
          可在任意位置聚焦搜索框
        </p>
        <p>
          使用
          <kbd class="kbd">Alt + a/s/d/f</kbd>
          切换不同平台的搜索
        </p>
        <p>
          在搜索框未聚焦时输入书签快捷键（例如
          <kbd class="kbd px-1.5 py-0.5">H</kbd>
          <kbd class="kbd px-1.5 py-0.5">N</kbd>
          代表 Hacker News）
        </p>
        <p>
          按
          <kbd class="kbd">Enter</kbd>
          默认使用我们托管的 SearXNG 进行搜索
        </p>
      </div>
    </div>
  </div>
</template>

<style>
kbd {
  --uno: px-1.5 py-0.5 rounded-sm font-sans font-semibold text-xs bg-bg-alt
    text-text-2 border-2 border-div nowrap;
}
</style>
