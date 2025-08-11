<template>
  <div class="max-w-md mx-auto">
    <h1 class="text-2xl font-bold mb-6">Reset password</h1>
    <form class="space-y-4" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium mb-1">New password</label>
        <input v-model="password" type="password" required class="w-full rounded border px-3 py-2" />
      </div>
      <button type="submit" class="px-4 py-2 bg-black text-white rounded">Update password</button>
    </form>
  </div>
</template>
<script setup>
import { useAuthService } from '@/composables/useAuthService'
const router = useRouter()
const { updatePasswordWithToken } = useAuthService()
const password = ref('')
const token = computed(() => new URLSearchParams(window.location.search).get('token') || '')
const loading = ref(false)

const onSubmit = async () => {
  try {
    loading.value = true
    await updatePasswordWithToken(token.value, password.value)
    router.push('/auth/login')
  } catch (e) {
    alert(e?.message || 'Failed to update password')
  } finally {
    loading.value = false
  }
}
</script>


