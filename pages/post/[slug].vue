<template>
  <article class="prose max-w-none" v-if="post">
    <h1>{{ post.title }}</h1>
    <p class="text-sm text-gray-500">By {{ post.author_email }} · {{ new Date(post.created_at).toLocaleString() }}</p>
    <div class="mt-6 whitespace-pre-wrap">
      {{ post.content }}
    </div>
  </article>
  <div v-else>Not found</div>
</template>
<script setup>
import { usePostsService } from '@/composables/usePostsService'
const route = useRoute()
const { getBySlug } = usePostsService()

const { data: post } = await useAsyncData(async () => {
  return await getBySlug(route.params.slug)
})
</script>

