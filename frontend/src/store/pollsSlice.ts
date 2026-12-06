import { Poll } from "@/interfaces/Poll";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RESET_ALL } from "./actions";

type PollsState = Record<string, Poll>;

const initialState: PollsState = {};

const pollsSlice = createSlice({
  name: "polls",
  initialState,
  reducers: {
    savePoll: (
      state,
      action: PayloadAction<{ postId: string; poll: Poll }>,
    ) => {
      const { postId, poll } = action.payload;
      state[postId] = poll;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(RESET_ALL, () => initialState);
  },
});

export const { savePoll } = pollsSlice.actions;

export default pollsSlice.reducer;
