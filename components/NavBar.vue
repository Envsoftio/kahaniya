<template>
  <nav class="border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
    <div class="container mx-auto px-4 h-16 flex items-center justify-between">
      <div class="flex items-center gap-4">
        <NuxtLink to="/" class="font-semibold text-lg">W&amp;R</NuxtLink>
        <NuxtLink v-if="isAuthed" to="/writer" class="text-sm text-gray-600 hover:text-gray-900">Dashboard</NuxtLink>
      </div>
      <div class="flex items-center gap-2">
        <span v-if="isAuthed" class="text-sm text-gray-700 hidden sm:block">{{ userEmail }}</span>
        <NuxtLink v-if="!isAuthed" to="/auth/login" class="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-gray-900 text-white text-sm hover:bg-black transition">Login</NuxtLink>
        <NuxtLink v-if="!isAuthed" to="/auth/signup" class="inline-flex items-center gap-2 px-3 py-2 rounded-md border text-sm hover:bg-gray-50 transition">Sign up</NuxtLink>
        <button v-else class="inline-flex items-center gap-2 px-3 py-2 rounded-md border text-sm hover:bg-gray-50 transition" @click="logout">Logout</button>
      </div>
    </div>
  </nav>
</template>
<script setup>
import { useSupabase } from '@/composables/useSupabase'
import { useAuthService } from '@/composables/useAuthService'
const router = useRouter()
const { signOut } = useAuthService()
const supabase = useSupabase()

const isAuthed = ref(false)
const userEmail = ref('')
watchEffect(async () => {
  const { data: { user } } = await supabase.auth.getUser()
  isAuthed.value = !!user
  userEmail.value = user?.email || ''
  // no roles: any authenticated user can access Dashboard
})

const logout = async () => {
  await signOut()
  router.push('/')
}
</script>

