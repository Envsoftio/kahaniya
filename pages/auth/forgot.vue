<template>
  <div class="max-w-md mx-auto">
    <h1 class="text-2xl font-bold mb-6">Forgot password</h1>
    <form class="space-y-4" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium mb-1">Email</label>
        <input v-model="email" type="email" required class="w-full rounded border px-3 py-2" placeholder="you@example.com" />
      </div>
      <button type="submit" class="px-4 py-2 bg-black text-white rounded">Send reset link</button>
    </form>
    <p v-if="message" class="text-sm text-green-700 mt-4">{{ message }}</p>
  </div>
</template>
<script setup>
import { useAuthService } from '@/composables/useAuthService'
const { sendPasswordReset } = useAuthService()
const email = ref('')
const message = ref('')
const loading = ref(false)

const onSubmit = async () => {
  try {
    loading.value = true
    await sendPasswordReset(email.value)
    message.value = 'If an account exists for that email, a reset link has been sent.'
  } catch (e) {
    alert(e?.message || 'Failed to send reset link')
  } finally {
    loading.value = false
  }
}
</script>


