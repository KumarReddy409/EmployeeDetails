import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface AuthUser {
  uid: string
  displayName: string | null
  email: string | null
  photoURL: string | null
  role?: 'Admin' | 'Employee'
}

interface AuthState {
  user: AuthUser | null
  loading: boolean
}

const initialState: AuthState = {
  user: null,
  loading: true,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload
      state.loading = false
      try {
        if (action.payload) localStorage.setItem('auth_user', JSON.stringify(action.payload))
        else localStorage.removeItem('auth_user')
      } catch {}
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },
    signOutLocal(state) {
      state.user = null
      state.loading = false
      try { localStorage.removeItem('auth_user') } catch {}
    },
  },
})

export const { setUser, setLoading, signOutLocal } = authSlice.actions
export default authSlice.reducer

