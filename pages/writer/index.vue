<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">Writer Dashboard</h1>
      <NuxtLink to="/writer/editor" class="px-3 py-2 rounded bg-black text-white text-sm">New Post</NuxtLink>
    </div>
    <div class="grid gap-4 md:grid-cols-2">
      <div v-for="post in posts" :key="post.id" class="rounded border bg-white p-4">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold">{{ post.title }}</h2>
          <span class="text-xs" :class="post.published ? 'text-green-600' : 'text-yellow-600'">
            {{ post.published ? 'Published' : 'Draft' }}
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-1">Slug: {{ post.slug }}</p>
        <p class="text-sm text-gray-700 mt-3 line-clamp-3">{{ post.content }}</p>
        <div class="mt-3">
          <NuxtLink :to="`/post/${post.slug}`" class="text-sm text-blue-600 hover:underline">Open</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { usePostsService } from '@/composables/usePostsService'
definePageMeta({ middleware: 'require-auth' })
const { listAll } = usePostsService()
const { data: posts } = await useAsyncData(() => listAll())
</script>

