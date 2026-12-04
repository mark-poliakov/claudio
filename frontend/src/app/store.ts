import { configureStore } from "@reduxjs/toolkit";
import audioEditorReducer from '../AudioEditor/audioEditorSlice';

export const store = configureStore({
  reducer: {
    audioEditor: audioEditorReducer,
  }
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;