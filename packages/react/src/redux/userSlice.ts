import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { User as FirebaseUser } from "firebase/auth"

import type { GetUsersMeResponse } from "@/globals/requests/requests.model"

import { getUsersPersonalData } from "@/api/api.utils"

type UserState = GetUsersMeResponse & {
  isLoading: boolean
  error?: string
}

const initialState: UserState = {
  uid: "",
  email: "",
  firstName: "",
  lastName: "",
  role: "driver",
  isLoading: true,
  error: ""
}

const handleUserInit = (user: FirebaseUser | null) => {
  if (!user) {
    return
  }

  return getUsersPersonalData()
}

export const initUserData = createAsyncThunk(
  "user/fetch-metadata",
  handleUserInit
)

const userSlice = createSlice({
  name: "user",
  initialState: { ...initialState },
  reducers: {},
  extraReducers: builder => {
    builder.addCase(initUserData.pending, state => {
      state.isLoading = true
    })
    builder.addCase(initUserData.fulfilled, (state, action) => {
      const { payload } = action

      if (!payload) {
        Object.assign(state, { ...initialState, isLoading: false })
        return
      }

      Object.assign(state, { ...payload, isLoading: false, error: "" })
    })
    builder.addCase(initUserData.rejected, (state, action) => {
      Object.assign(state, {
        ...initialState,
        error: action.error.message || "Failed to fetch user data",
        isLoading: false
      })
    })
  }
})

export const { reducer: user } = userSlice
