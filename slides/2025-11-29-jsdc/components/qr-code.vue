<script lang="ts" setup>
import { useQRCode } from '@vueuse/integrations/useQRCode'

const props = defineProps<{
  url: string
}>()

const src = useQRCode(props.url)
</script>

<template>
  <img :src="src" />
</template>
