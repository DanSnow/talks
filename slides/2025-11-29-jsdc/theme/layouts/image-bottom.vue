<script setup lang="ts">
import { computed } from 'vue'
import { handleBackground } from '../layoutHelper'

const props = defineProps<{
  image: string
}>()

const style = computed(() => handleBackground(props.image))
</script>

<template>
  <div class="slidev-layout image-bottom">
    <div class="w-full p-8">
      <slot />
    </div>
    <div class="h-[calc(40*var(--vh,1vh))]" :style="style" />
  </div>
</template>
