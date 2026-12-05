import { createSlice } from "@reduxjs/toolkit";

interface SelectedRegion {
  id: string,
  start: number,
  end: number,
}

interface audioEditorState {
  selectedRegion: SelectedRegion | null,
}

const initialState: audioEditorState = {
  selectedRegion: null,
}

const audioEditorSlice = createSlice({
  name: 'audioEditor',
  initialState,
  reducers: {
    setSelectedRegion: (state, action: { payload: SelectedRegion }) => {
      state.selectedRegion = action.payload;
    },
    clearSelectedRegion: (state) => {
      state.selectedRegion = null;
    },
  },
});

export const { setSelectedRegion, clearSelectedRegion } = audioEditorSlice.actions;
export default audioEditorSlice.reducer;