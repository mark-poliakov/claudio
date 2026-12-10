import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AudioSource, EditOperation } from "../features/project/editOperations";

interface SelectedRegion {
  id: string,
  start: number,
  end: number,
}

type EditHistory = {
  undoStack: EditOperation[];
  redoStack: EditOperation[];
  canUndo: boolean;
  canRedo: boolean;
}

interface audioEditorState {
  selectedRegion: SelectedRegion | null,
  editHistory: EditHistory,
  currentBuffer: AudioBuffer | null,
  source: AudioSource | null,
  encoding: string,
}

const initialState: audioEditorState = {
  selectedRegion: null,
  editHistory: { undoStack: [], redoStack: [], canUndo: false, canRedo: false },
  currentBuffer: null,
  source: null,
  encoding: 'mp3',
}

const audioEditorSlice = createSlice({
  name: 'audioEditor',
  initialState,
  reducers: {
    setCurrentBuffer: (state, action: PayloadAction<AudioBuffer | null>) => {
      state.currentBuffer = action.payload;
    },
    setAudioSource: (state, action: PayloadAction<AudioSource | null>) => {
      state.source = action.payload;
      if (action.payload) {
        state.currentBuffer = null;
        state.selectedRegion = null;
        state.editHistory.undoStack = [];
        state.editHistory.redoStack = [];
        state.editHistory.canUndo = false;
        state.editHistory.canRedo = false;
      }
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
        source: AudioSource;
        undo: EditOperation[];
        redo: EditOperation[];
      }>,
    ) => {
      state.currentBuffer = action.payload.current;
      state.source = action.payload.source;
      state.editHistory.undoStack = action.payload.undo;
      state.editHistory.redoStack = action.payload.redo;
      state.editHistory.canUndo = action.payload.undo.length > 0;
      state.editHistory.canRedo = action.payload.redo.length > 0;
      state.selectedRegion = null;
    },
    commitEdit: (state, action: PayloadAction<{next: AudioBuffer, operation: EditOperation}>) => {
      state.editHistory.undoStack.push(action.payload.operation);
      state.editHistory.redoStack = [];
      state.currentBuffer = action.payload.next;
      state.editHistory.canUndo = true;
      state.editHistory.canRedo = false;
    },
    undo: (state, action: PayloadAction<{ next: AudioBuffer }>) => {
      const operation = state.editHistory.undoStack.pop();
      if (operation === undefined) {
        return;
      }
      state.editHistory.redoStack.push(operation);
      state.currentBuffer = action.payload.next;
      state.editHistory.canUndo = state.editHistory.undoStack.length > 0;
      state.editHistory.canRedo = true;
    },
    redo: (state, action: PayloadAction<{ next: AudioBuffer }>) => {
      const operation = state.editHistory.redoStack.pop();
      if (operation === undefined) {
        return;
      }
      state.editHistory.undoStack.push(operation);
      state.currentBuffer = action.payload.next;
      state.editHistory.canRedo = state.editHistory.redoStack.length > 0;
      state.editHistory.canUndo = true;
    },
  },
});

export const {
  setCurrentBuffer,
  setAudioSource,
  setSelectedRegion,
  clearSelectedRegion,
  hydrateProject,
  commitEdit,
  undo,
  redo,
} = audioEditorSlice.actions;
export default audioEditorSlice.reducer;