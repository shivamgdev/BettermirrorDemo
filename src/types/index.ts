export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  createdAt: string;
  dueDate?: string;
}

export interface Quote {
  id: number;
  quote: string;
  author: string;
}

export interface TaskState {
  tasks: Task[];
  filter: "all" | "active" | "completed";
  searchQuery: string;
  isLoading: boolean;
}

export interface UIState {
  isAddingTask: boolean;
  selectedPriority: Task["priority"];
  theme: "light" | "dark";
}
