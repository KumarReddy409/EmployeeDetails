import { createSlice } from '@reduxjs/toolkit'

interface UIState {
  dark: boolean
}

const initialState: UIState = {
  dark: false,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setDark(state, action) {
      state.dark = action.payload as boolean
    },
    toggleDark(state) {
      state.dark = !state.dark
    },
  },
})

export const { setDark, toggleDark } = uiSlice.actions
export default uiSlice.reducer

