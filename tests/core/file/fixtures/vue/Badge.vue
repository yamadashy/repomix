<template>
  <!-- <script>old()</script> -->
  <span>https://example.org {{ label }}</span>
</template>
<script setup lang="ts">
const label: string = "info"; // default
</script>
<style scoped lang="scss">
span { background: url(//example.org/info.svg); } // icon
</style>
