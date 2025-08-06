import React from "react";
import { Provider } from "react-redux";
import { TaskScreen } from "./src/screens/TaskScreen";
import { store } from "./src/store";

export default function App() {
  return (
    <Provider store={store}>
      <TaskScreen />
    </Provider>
  );
}
