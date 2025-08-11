<template>
  <div class="max-w-2xl">
    <h1 class="text-2xl font-bold mb-6">New Post</h1>
    <form class="space-y-4" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium mb-1">Title</label>
        <input v-model="title" class="w-full rounded border px-3 py-2" placeholder="Awesome article title" required />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Slug</label>
        <input v-model="slug" class="w-full rounded border px-3 py-2" placeholder="awesome-article-title" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Content</label>
        <textarea v-model="content" rows="10" class="w-full rounded border px-3 py-2" placeholder="Write your article..." required />
      </div>
      <div class="flex items-center gap-3">
        <label class="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" v-model="publishNow" />
          Publish now
        </label>
      </div>
      <div class="flex gap-2">
        <button type="submit" class="px-4 py-2 bg-black text-white rounded">Create</button>
        <NuxtLink to="/writer" class="px-4 py-2 border rounded">Cancel</NuxtLink>
      </div>
    </form>
  </div>
</template>
<script setup>
import { usePostsService } from '@/composables/usePostsService'
definePageMeta({ middleware: 'require-auth' })
const router = useRouter()
const { create } = usePostsService()

const title = ref('')
const slug = ref('')
const content = ref('')
const publishNow = ref(true)

watch(title, (t) => {
  if (!slug.value) {
    slug.value = t
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
  }
})

const onSubmit = async () => {
  try {
    await create({
      slug: slug.value,
      title: title.value,
      content: content.value,
      published: publishNow.value
    })
    router.push('/writer')
  } catch (e) {
    alert(e?.message || 'Failed to create post')
  }
}
</script>

