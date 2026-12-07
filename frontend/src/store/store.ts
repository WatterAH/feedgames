import feedSlice from "./feedSlice";
import tendencySlice from "./tendencySlice";
import activitySlice from "./activity";
import userSlice from "./userSlice";
import inboxSlice from "./inboxSlice";
import pollsSlice from "./pollsSlice";
import musicSlice from "./musicSlice";
import { configureStore } from "@reduxjs/toolkit";

const store = configureStore({
  reducer: {
    feed: feedSlice,
    user: userSlice,
    tendency: tendencySlice,
    activity: activitySlice,
    inbox: inboxSlice,
    polls: pollsSlice,
    music: musicSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
