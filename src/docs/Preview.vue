<script setup lang="ts">
/**
 * 示例容器 —— 只有描边、不加底色：示例里的按钮本身就有底色，
 * 容器再有底色会让层次打架。
 */
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-3 rounded-3xl border border-border-button-default p-8">
    <slot />
  </div>
</template>
