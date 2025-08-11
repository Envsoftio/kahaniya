<template>
  <div class="max-w-md mx-auto">
    <h1 class="text-2xl font-bold mb-6">Email confirmed</h1>
    <p class="mb-4">Your email has been verified. You can proceed.</p>
    <div class="flex gap-2">
      <NuxtLink to="/auth/login" class="px-4 py-2 bg-black text-white rounded">Go to Login</NuxtLink>
      <NuxtLink to="/" class="px-4 py-2 border rounded">Home</NuxtLink>
    </div>
  </div>
</template>
<script setup>
import { useAuthService } from '@/composables/useAuthService'
const { exchangeConfirmFromUrl } = useAuthService()

onMounted(async () => {
  try {
    await exchangeConfirmFromUrl()
  } catch {}
})
</script>


