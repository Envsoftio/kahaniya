<template>
  <div class="max-w-md mx-auto">
    <h1 class="text-2xl font-bold mb-6">Create account</h1>
    <form class="space-y-4" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium mb-1">Email</label>
        <input v-model="email" type="email" required class="w-full rounded border px-3 py-2" placeholder="you@example.com" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Password</label>
        <input v-model="password" type="password" required class="w-full rounded border px-3 py-2" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">User Name</label>
        <input v-model="displayName" type="text" class="w-full rounded border px-3 py-2" placeholder="Your name" />
      </div>
      <!-- Role removed: users can be both reader and writer -->
      <button type="submit" class="px-4 py-2 bg-black text-white rounded">Sign up</button>
    </form>

    <p v-if="message" class="text-sm text-green-700 mt-4">{{ message }}</p>
  </div>
  </template>
  <script setup>
  import { useAuthService } from '@/composables/useAuthService'
  const { signUp } = useAuthService()
  const email = ref('')
  const password = ref('')
  const displayName = ref('')
  const message = ref('')
  const loading = ref(false)

  const onSubmit = async () => {
    try {
      loading.value = true
      await signUp(email.value, password.value, displayName.value)
      message.value = 'Account created. Check your email to verify your address before logging in.'
    } catch (e) {
      alert(e?.message || 'Signup failed')
    } finally {
      loading.value = false
    }
  }
  </script>


