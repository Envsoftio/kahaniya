<template>
  <div class="max-w-md mx-auto">
    <h1 class="text-2xl font-bold mb-6">Login</h1>
    <form class="space-y-4" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium mb-1">Email</label>
        <input v-model="email" type="email" required class="w-full rounded border px-3 py-2" placeholder="you@example.com" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Password</label>
        <input v-model="password" type="password" required class="w-full rounded border px-3 py-2" />
      </div>
      
      <div class="flex gap-2">
        <button type="submit" class="px-4 py-2 bg-black text-white rounded" :disabled="loading">
          <span v-if="!loading">Sign in</span>
          <span v-else>Signing in...</span>
        </button>
        <NuxtLink to="/" class="px-4 py-2 border rounded">Cancel</NuxtLink>
        <NuxtLink to="/auth/forgot" class="px-4 py-2 border rounded">Forgot?</NuxtLink>
        <NuxtLink to="/auth/signup" class="px-4 py-2 border rounded">Sign up</NuxtLink>
      </div>
    </form>
    <p v-if="errorMsg" class="text-sm text-red-600 mt-4">{{ errorMsg }}</p>
    <button
      v-if="showResend"
      @click="resendVerification"
      class="mt-2 text-sm underline"
      :disabled="resending"
    >
      <span v-if="!resending">Resend verification email</span>
      <span v-else>Sending...</span>
    </button>
    <p v-if="resent" class="text-sm text-green-700 mt-2">Verification email sent.</p>
  </div>
</template>
<script setup>
import { useAuthService } from '@/composables/useAuthService'
import { useApi } from '@/stores/useApi'
const router = useRouter()
const { signIn } = useAuthService()
const loading = ref(false)

const email = ref('')
const password = ref('')
// no role
const errorMsg = ref('')
const showResend = ref(false)
const resending = ref(false)
const resent = ref(false)

const onSubmit = async () => {
  try {
    loading.value = true
    errorMsg.value = ''
    showResend.value = false
    await signIn(email.value, password.value)
    router.push('/writer')
  } catch (e) {
    const msg = e?.message || 'Login failed'
    errorMsg.value = msg
    showResend.value = /verify/i.test(msg)
  } finally {
    loading.value = false
  }
}

const resendVerification = async () => {
  try {
    resending.value = true
    const api = useApi()
    await api.request({ path: '/auth/verify/send', method: 'POST', body: { email: email.value, name: '' }, auth: false })
    resent.value = true
  } catch (e) {
    // swallow
  } finally {
    resending.value = false
  }
}
</script>

