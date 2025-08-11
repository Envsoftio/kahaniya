// Posts data-access composable to avoid DB calls inside .vue files

import { useSupabase } from '@/composables/useSupabase'

export const usePostsService = () => {
  const supabase = useSupabase()

  const listAll = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('id, slug, title, content, author_email, published, created_at')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }

  const listPublished = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('slug, title, content, author_email, created_at')
      .eq('published', true)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }

  const getBySlug = async (slug) => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .limit(1)
      .single()
    if (error) throw error
    if (!data) return null
    if (!data.published) {
      const { data: sessionData } = await supabase.auth.getSession()
      if (!sessionData?.session) throw createError({ statusCode: 404 })
    }
    return data
  }

  const create = async ({ slug, title, content, published }) => {
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('posts').insert({
      slug: slug || undefined,
      title,
      content,
      author_email: user?.email,
      published: !!published
    })
    if (error) throw error
  }

  return { listAll, listPublished, getBySlug, create }
}


