import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RefObject } from "react";
import type WaveSurfer from "wavesurfer.js";
import { audioBufferToWavBlob } from "./helpers/helpers";

interface SelectedRegion {
  id: string,
  start: number,
  end: number,
}

type EditHistory = {
  undoStack: (AudioBuffer | null)[];
  redoStack: AudioBuffer[];
  canUndo: boolean;
  canRedo: boolean;
}

interface audioEditorState {
  selectedRegion: SelectedRegion | null,
  editHistory: EditHistory,
  currentBufferRef: RefObject<AudioBuffer | null> | null,
}

const initialState: audioEditorState = {
  selectedRegion: null,
  editHistory: { undoStack: [], redoStack: [], canUndo: false, canRedo: false },
  currentBufferRef: null,
}

const audioEditorSlice = createSlice({
  name: 'audioEditor',
  initialState,
  reducers: {
    setCurrentBufferRef: (state, action: PayloadAction<RefObject<AudioBuffer | null> | null>) => {
      state.currentBufferRef = action.payload;
      console.log(action.payload?.current);
      console.log("reducer called")
    },
    setSelectedRegion: (state, action: { payload: SelectedRegion }) => {
      state.selectedRegion = action.payload;
    },
    clearSelectedRegion: (state) => {
      state.selectedRegion = null;
    },
    commitEdit: (state, action: PayloadAction<{next: AudioBuffer, wavesurfer: WaveSurfer}>) => {
      state.editHistory.undoStack.push(state.currentBufferRef!.current);
      state.editHistory.redoStack = [];
      state.currentBufferRef!.current = action.payload.next;

      const blob = audioBufferToWavBlob(action.payload.next);
      action.payload.wavesurfer.loadBlob(blob);
      state.editHistory.canUndo = true;
      state.editHistory.canRedo = false;
    },
  },
});

export const { setCurrentBufferRef, setSelectedRegion, clearSelectedRegion, commitEdit } = audioEditorSlice.actions;
export default audioEditorSlice.reducer;