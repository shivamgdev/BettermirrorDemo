import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Task } from "../../../types";
import { colors, spacing, typography, shadows } from "../../../theme";

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const handleDelete = () => {
    translateX.value = withTiming(-300, { duration: 300 });
    opacity.value = withTiming(0, { duration: 300 }, () => {
      runOnJS(onDelete)(task.id);
    });
  };

  const handlePress = () => {
    scale.value = withSpring(0.98, {}, () => {
      scale.value = withSpring(1);
    });
    onToggle(task.id);
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case "high":
        return colors.error;
      case "medium":
        return colors.warning;
      case "low":
        return colors.success;
      default:
        return colors.textSecondary;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <TouchableOpacity
        style={[styles.card, task.completed && styles.completedCard]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <View style={styles.header}>
          <View style={styles.checkboxContainer}>
            <View
              style={[styles.checkbox, task.completed && styles.checkedBox]}
            >
              {task.completed && (
                <Ionicons name="checkmark" size={16} color={colors.surface} />
              )}
            </View>
          </View>

          <View style={styles.content}>
            <Text
              style={[styles.title, task.completed && styles.completedText]}
            >
              {task.title}
            </Text>

            {task.description && (
              <Text
                style={[
                  styles.description,
                  task.completed && styles.completedText,
                ]}
              >
                {task.description}
              </Text>
            )}

            <View style={styles.metadata}>
              <View
                style={[
                  styles.priorityBadge,
                  { backgroundColor: getPriorityColor() },
                ]}
              >
                <Text style={styles.priorityText}>
                  {task.priority.toUpperCase()}
                </Text>
              </View>

              <Text style={styles.date}>{formatDate(task.createdAt)}</Text>
            </View>
          </View>

          <View style={styles.actions}>
            {onEdit && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => onEdit(task)}
              >
                <Ionicons
                  name="create-outline"
                  size={20}
                  color={colors.primary}
                />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleDelete}
            >
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    ...shadows.small,
  },

  completedCard: {
    opacity: 0.7,
    backgroundColor: "#f8f9fa",
  },

  header: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  checkboxContainer: {
    paddingTop: 2,
    marginRight: spacing.sm,
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },

  checkedBox: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },

  content: {
    flex: 1,
  },

  title: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  description: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },

  completedText: {
    textDecorationLine: "line-through",
    color: colors.textSecondary,
  },

  metadata: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  priorityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },

  priorityText: {
    ...typography.caption,
    color: colors.surface,
    fontWeight: "600",
  },

  date: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  actions: {
    flexDirection: "row",
    marginLeft: spacing.sm,
  },

  actionButton: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
  },
});
