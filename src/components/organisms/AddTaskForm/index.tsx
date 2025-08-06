import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "../../atoms/Input";
import { Button } from "../../atoms/Button";
import { addTask, saveTasksToStorage } from "../../../store/slices/tasksSlice";
import {
  toggleAddingTask,
  setSelectedPriority,
} from "../../../store/slices/uiSlice";
import { RootState, AppDispatch } from "../../../store";
import { Task } from "../../../types";
import { colors, spacing, shadows } from "../../../theme";

export const AddTaskForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { selectedPriority } = useSelector((state: RootState) => state.ui);
  const { tasks } = useSelector((state: RootState) => state.tasks);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Task title is required");
      return;
    }

    setIsSubmitting(true);

    try {
      const newTask: Omit<Task, "id" | "createdAt"> = {
        title: title.trim(),
        description: description.trim(),
        completed: false,
        priority: selectedPriority,
        dueDate: undefined,
      };

      dispatch(addTask(newTask));

      // Save to local storage
      const updatedTasks = [
        {
          ...newTask,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        },
        ...tasks,
      ];

      await dispatch(saveTasksToStorage(updatedTasks));

      // Reset form
      setTitle("");
      setDescription("");
      dispatch(setSelectedPriority("medium"));
      dispatch(toggleAddingTask());
    } catch (error) {
      Alert.alert("Error", "Failed to save task. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setTitle("");
    setDescription("");
    dispatch(setSelectedPriority("medium"));
    dispatch(toggleAddingTask());
  };

  const priorities: Task["priority"][] = ["low", "medium", "high"];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        <Input
          label="Task Title"
          value={title}
          onChangeText={setTitle}
          placeholder="Enter task title..."
          leftIcon={
            <Ionicons
              name="document-text-outline"
              size={20}
              color={colors.textSecondary}
            />
          }
          autoFocus
        />

        <Input
          label="Description (Optional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Add more details..."
          multiline
          numberOfLines={3}
          style={{ textAlignVertical: "top" }}
          leftIcon={
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.textSecondary}
            />
          }
        />

        <View style={styles.prioritySection}>
          <Input
            label="Priority"
            value={selectedPriority.toUpperCase()}
            editable={false}
            leftIcon={
              <Ionicons
                name="flag-outline"
                size={20}
                color={colors.textSecondary}
              />
            }
          />

          <View style={styles.priorityButtons}>
            {priorities.map((priority) => (
              <Button
                key={priority}
                title={priority.toUpperCase()}
                onPress={() => dispatch(setSelectedPriority(priority))}
                variant={selectedPriority === priority ? "primary" : "outline"}
                size="small"
                style={styles.priorityButton}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <Button
          title="Cancel"
          onPress={handleCancel}
          variant="ghost"
          style={styles.actionButton}
        />

        <Button
          title="Add Task"
          onPress={handleSubmit}
          loading={isSubmitting}
          style={styles.actionButton}
          icon={<Ionicons name="add" size={20} color={colors.surface} />}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.lg,
    marginHorizontal: spacing.md,
    marginBottom: spacing.xxxl,
    ...shadows.medium,
    height: "65%",
  },

  form: {
    flex: 1,
  },

  prioritySection: {
    marginBottom: spacing.lg,
  },

  priorityButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
    gap: spacing.sm,
  },

  priorityButton: {
    flex: 1,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },

  actionButton: {
    flex: 1,
  },
});
