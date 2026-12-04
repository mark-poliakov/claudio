import { createSlice } from "@reduxjs/toolkit";

interface audioEditorState {
  currentTrackUrl: string | undefined,
}

const initialState: audioEditorState = {
  currentTrackUrl: '/PresentNewDrums.mp3',
}

const audioEditorSlice = createSlice({
  name: 'audioEditor',
  initialState,
  reducers: {
    
  },
});

export default audioEditorSlice.reducer;