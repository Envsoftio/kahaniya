import { defineStore } from 'pinia'
import { useRuntimeConfig } from '#imports'
import { useSupabase } from '@/composables/useSupabase'

export const useApi = defineStore('api', {
  state: () => ({
    baseUrl: '/api'
  }),
  actions: {
    async request(opts) {
      const { path, method = 'GET', query, body, headers = {}, auth = true } = opts
      const config = useRuntimeConfig()

      const params = new URLSearchParams()
      if (query) {
        for (const [key, value] of Object.entries(query)) {
          if (value === undefined || value === null) continue
          params.append(key, String(value))
        }
      }
      const qs = params.toString()

      const urlBase = this.baseUrl || (config.public && config.public.apiBase) || '/api'
      const url = `${urlBase}${path}${qs ? `?${qs}` : ''}`

      const init = {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      }

      if (auth) {
        const supabase = useSupabase()
        const { data } = await supabase.auth.getSession()
        const token = data && data.session && data.session.access_token
        if (token) {
          init.headers.Authorization = `Bearer ${token}`
        }
      }

      if (body !== undefined) {
        init.body = JSON.stringify(body)
      }

      const res = await fetch(url, init)
      if (!res.ok) {
        const errorText = await res.text().catch(() => '')
        throw new Error(errorText || `Request failed with ${res.status}`)
      }
      const contentType = res.headers.get('content-type') || ''
      if (contentType.includes('application/json')) {
        return await res.json()
      }
      return await res.text()
    }
  }
})


