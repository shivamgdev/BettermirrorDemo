import React, { useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Text,
  FlatList,
  RefreshControl,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../../components/atoms/Button";
import { Input } from "../../components/atoms/Input";
import { TaskCard } from "../../components/molecules/TaskCard";
import { AddTaskForm } from "../../components/organisms/AddTaskForm";
import { useGetRandomQuoteQuery } from "../../store/api/quotesApi";
import {
  loadTasksFromStorage,
  saveTasksToStorage,
  toggleTask,
  deleteTask,
  setFilter,
  setSearchQuery,
  selectFilteredTasks,
} from "../../store/slices/tasksSlice";
import { toggleAddingTask } from "../../store/slices/uiSlice";
import { useDebounce } from "../../hooks/useDebounce";
import { RootState, AppDispatch } from "../../store";
import { colors, spacing, typography } from "../../theme";

export const TaskScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const filteredTasks = useSelector(selectFilteredTasks);
  const { filter, searchQuery, isLoading } = useSelector(
    (state: RootState) => state.tasks
  );
  const { isAddingTask } = useSelector((state: RootState) => state.ui);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const { data: quote, refetch: refetchQuote } = useGetRandomQuoteQuery();

  useEffect(() => {
    dispatch(loadTasksFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (filteredTasks.length > 0) {
      dispatch(saveTasksToStorage(filteredTasks));
    }
  }, [filteredTasks, dispatch]);

  const handleToggleTask = useCallback(
    (id: string) => {
      dispatch(toggleTask(id));
    },
    [dispatch]
  );

  const handleDeleteTask = useCallback(
    (id: string) => {
      dispatch(deleteTask(id));
    },
    [dispatch]
  );

  const handleRefresh = useCallback(() => {
    dispatch(loadTasksFromStorage());
    refetchQuote();
  }, [dispatch, refetchQuote]);

  const filters = [
    { key: "all", title: "All", icon: "list-outline" },
    { key: "active", title: "Active", icon: "radio-button-off-outline" },
    { key: "completed", title: "Done", icon: "checkmark-circle-outline" },
  ] as const;

  const renderTask = ({ item, index }: any) => (
    <TaskCard
      key={item.id}
      task={item}
      onToggle={handleToggleTask}
      onDelete={handleDeleteTask}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="clipboard-outline"
        size={64}
        color={colors.textSecondary}
      />
      <Text style={styles.emptyTitle}>No tasks yet</Text>
      <Text style={styles.emptySubtitle}>
        {filter === "all"
          ? "Create your first task to get started"
          : `No ${filter} tasks found`}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[colors.primary, colors.secondary]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>My Tasks</Text>
        <Text style={styles.headerSubtitle}>
          {filteredTasks.length} {filter} tasks
        </Text>

        {quote && (
          <View style={styles.quoteContainer}>
            <Text style={styles.quoteText}>"{quote.quote}"</Text>
            <Text style={styles.quoteAuthor}>— {quote.author}</Text>
          </View>
        )}
      </LinearGradient>

      <View style={styles.content}>
        {/* Search and Filters */}
        <View style={styles.controls}>
          <Input
            value={searchQuery}
            onChangeText={(text) => dispatch(setSearchQuery(text))}
            placeholder="Search tasks..."
            containerStyle={styles.searchContainer}
            leftIcon={
              <Ionicons name="search" size={20} color={colors.textSecondary} />
            }
          />

          <View style={styles.filterTabs}>
            {filters.map((filterOption) => (
              <Button
                key={filterOption.key}
                title={filterOption.title}
                onPress={() => dispatch(setFilter(filterOption.key))}
                variant={filter === filterOption.key ? "primary" : "ghost"}
                size="small"
                style={styles.filterTab}
                icon={
                  <Ionicons
                    name={filterOption.icon as any}
                    size={16}
                    color={
                      filter === filterOption.key
                        ? colors.surface
                        : colors.primary
                    }
                  />
                }
              />
            ))}
          </View>
        </View>

        {/* Tasks List */}
        <FlatList
          data={filteredTasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.taskList}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
        />

        {/* Add Task Button */}
        <Button
          onPress={() => dispatch(toggleAddingTask())}
          style={styles.addButton}
          icon={<Ionicons name="add" size={24} color={colors.surface} />}
        />

        {/* Add Task Form Modal */}
        {isAddingTask && <AddTaskForm />}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  headerTitle: {
    ...typography.h1,
    color: colors.surface,
    textAlign: "center",
  },

  headerSubtitle: {
    ...typography.body,
    color: colors.surface,
    textAlign: "center",
    opacity: 0.9,
    marginTop: spacing.xs,
  },

  quoteContainer: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
  },

  quoteText: {
    ...typography.body,
    color: colors.surface,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 22,
  },

  quoteAuthor: {
    ...typography.caption,
    color: colors.surface,
    textAlign: "center",
    marginTop: spacing.xs,
    opacity: 0.8,
  },

  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },

  controls: {
    paddingVertical: spacing.lg,
  },

  searchContainer: {
    marginBottom: spacing.md,
  },

  filterTabs: {
    flexDirection: "row",
    gap: spacing.sm,
  },

  filterTab: {
    flex: 1,
  },

  taskList: {
    flexGrow: 1,
    paddingBottom: 100, // Space for floating button
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl * 2,
  },

  emptyTitle: {
    ...typography.h2,
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: "center",
  },

  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
    opacity: 0.7,
  },

  addButton: {
    position: "absolute",
    bottom: spacing.lg,
    right: spacing.lg,
    borderRadius: 28,
    width: 56,
    height: 56,
    elevation: 8,
  },
});
