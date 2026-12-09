import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type WaveSurfer from "wavesurfer.js";
import { audioBufferToWavBlob } from "./helpers/helpers";

interface SelectedRegion {
  id: string,
  start: number,
  end: number,
}

type EditHistory = {
  undoStack: (AudioBuffer | null)[];
  redoStack: (AudioBuffer | null)[];
  canUndo: boolean;
  canRedo: boolean;
}

interface audioEditorState {
  selectedRegion: SelectedRegion | null,
  editHistory: EditHistory,
  currentBuffer: AudioBuffer | null,
  encoding: string,
}

const initialState: audioEditorState = {
  selectedRegion: null,
  editHistory: { undoStack: [], redoStack: [], canUndo: false, canRedo: false },
  currentBuffer: null,
  encoding: 'mp3',
}

const audioEditorSlice = createSlice({
  name: 'audioEditor',
  initialState,
  reducers: {
    setCurrentBuffer: (state, action: PayloadAction<AudioBuffer | null>) => {
      state.currentBuffer = action.payload;
    },
    setSelectedRegion: (state, action: { payload: SelectedRegion }) => {
      state.selectedRegion = action.payload;
    },
    clearSelectedRegion: (state) => {
      state.selectedRegion = null;
    },
    hydrateProject: (
      state,
      action: PayloadAction<{
        current: AudioBuffer;
        undo: AudioBuffer[];
        redo: AudioBuffer[];
      }>,
    ) => {
      state.currentBuffer = action.payload.current;
      state.editHistory.undoStack = action.payload.undo;
      state.editHistory.redoStack = action.payload.redo;
      state.editHistory.canUndo = action.payload.undo.length > 0;
      state.editHistory.canRedo = action.payload.redo.length > 0;
      state.selectedRegion = null;
    },
    commitEdit: (state, action: PayloadAction<{next: AudioBuffer, wavesurfer: WaveSurfer}>) => {
      state.editHistory.undoStack.push(state.currentBuffer);
      state.editHistory.redoStack = [];
      state.currentBuffer = action.payload.next;

      const blob = audioBufferToWavBlob(action.payload.next);
      action.payload.wavesurfer.loadBlob(blob);
      state.editHistory.canUndo = true;
      state.editHistory.canRedo = false;
    },
    undo: (state, action: PayloadAction<{ wavesurfer: WaveSurfer }>) => {
      const previousAudioBuffer = state.editHistory.undoStack.pop();
      if (previousAudioBuffer === undefined) {
        return;
      }
      state.editHistory.redoStack.push(state.currentBuffer);
      state.currentBuffer = previousAudioBuffer;
      if (!previousAudioBuffer) {
        action.payload.wavesurfer.empty();
      } else {
        action.payload.wavesurfer.loadBlob(audioBufferToWavBlob(previousAudioBuffer));
      }
      state.editHistory.canUndo = state.editHistory.undoStack.length > 0;
      state.editHistory.canRedo = true;
    },
    redo: (state, action: PayloadAction<{ wavesurfer: WaveSurfer }>) => {
      const nextAudioBuffer = state.editHistory.redoStack.pop();
      if (nextAudioBuffer === undefined) {
        return;
      }
      state.editHistory.undoStack.push(state.currentBuffer);
      state.currentBuffer = nextAudioBuffer;
      if (!nextAudioBuffer) {
        action.payload.wavesurfer.empty();
      } else {
        action.payload.wavesurfer.loadBlob(audioBufferToWavBlob(nextAudioBuffer));
      }
      state.editHistory.canRedo = state.editHistory.redoStack.length > 0;
      state.editHistory.canUndo = true;
    },
  },
});

export const {
  setCurrentBuffer,
  setSelectedRegion,
  clearSelectedRegion,
  hydrateProject,
  commitEdit,
  undo,
  redo,
} = audioEditorSlice.actions;
export default audioEditorSlice.reducer;