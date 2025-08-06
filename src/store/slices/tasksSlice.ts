import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task, TaskState } from "../../types";

const STORAGE_KEY = "@tasks";

export const loadTasksFromStorage = createAsyncThunk(
  "tasks/loadFromStorage",
  async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(STORAGE_KEY);
      return storedTasks ? JSON.parse(storedTasks) : [];
    } catch (error) {
      console.error("Error loading tasks:", error);
      return [];
    }
  }
);

export const saveTasksToStorage = createAsyncThunk(
  "tasks/saveToStorage",
  async (tasks: Task[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return tasks;
    } catch (error) {
      console.error("Error saving tasks:", error);
      throw error;
    }
  }
);

const initialState: TaskState = {
  tasks: [],
  filter: "all",
  searchQuery: "",
  isLoading: false,
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    addTask: (state, action: PayloadAction<Omit<Task, "id" | "createdAt">>) => {
      const newTask: Task = {
        ...action.payload,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      state.tasks.unshift(newTask);
    },

    toggleTask: (state, action: PayloadAction<string>) => {
      const task = state.tasks.find((t) => t.id === action.payload);
      if (task) {
        task.completed = !task.completed;
      }
    },

    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },

    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
    },

    setFilter: (state, action: PayloadAction<TaskState["filter"]>) => {
      state.filter = action.payload;
    },

    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },

    clearCompleted: (state) => {
      state.tasks = state.tasks.filter((t) => !t.completed);
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loadTasksFromStorage.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadTasksFromStorage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks = action.payload;
      })
      .addCase(loadTasksFromStorage.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(saveTasksToStorage.fulfilled, (state, action) => {
        // Tasks already updated in state, this is just for persistence
      });
  },
});

export const {
  addTask,
  toggleTask,
  deleteTask,
  updateTask,
  setFilter,
  setSearchQuery,
  clearCompleted,
} = tasksSlice.actions;

export default tasksSlice.reducer;

// Selectors with memoization
export const selectFilteredTasks = (state: { tasks: TaskState }) => {
  const { tasks, filter, searchQuery } = state.tasks;

  return tasks.filter((task) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !task.completed) ||
      (filter === "completed" && task.completed);

    const matchesSearch =
      searchQuery === "" ||
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });
};
