import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface MusicState {
  playing: string | null;
}

const initialState: MusicState = {
  playing: null,
};

const musicSlice = createSlice({
  name: "music",
  initialState,
  reducers: {
    playMusic: (state, action: PayloadAction<string>) => {
      state.playing = action.payload;
    },
    stopMusic: (state, action: PayloadAction<string>) => {
      if (state.playing === action.payload) state.playing = null;
    },
  },
});

export const { playMusic, stopMusic } = musicSlice.actions;

export default musicSlice.reducer;
