import { defineStore } from 'pinia'
import { login as apiLogin, logout as apiLogout } from '@/services/api'

const TOKEN_KEY = 'token'
const USER_KEY = 'usuario'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: localStorage.getItem(USER_KEY) || '',
  }),
  getters: {
    isAuthenticated: (s) => Boolean(s.token),
    userName: (s) => s.user || 'Administrador',
  },
  actions: {
    async login(email: string, password: string) {
      const { token, user } = await apiLogin(email, password)
      this.token = token
      this.user = user?.name || ''
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, this.user)
    },
    async restore() {
      this.token = localStorage.getItem(TOKEN_KEY) || ''
      this.user = localStorage.getItem(USER_KEY) || ''
    },
    async logout() {
      try {
        await apiLogout(this.token)
      } catch {
        // noop
      }
      this.token = ''
      this.user = ''
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },
  },
})
