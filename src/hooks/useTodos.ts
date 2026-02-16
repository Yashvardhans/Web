/**
 * Custom hook for managing private to-do items
 */

import { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { todoStorage } from '@/lib/storage';
import type { Todo, TodoInput, TodoStatus, ApiResponse } from '@/types';

export function useTodos() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Get all todos for current user
  const todos = useMemo(() => {
    if (!user) return [];
    return todoStorage.getByUser(user.id).sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, refreshKey]);

  // Filter by status
  const pendingTodos = useMemo(() => {
    return todos.filter((t) => t.status === 'pending');
  }, [todos]);

  const inProgressTodos = useMemo(() => {
    return todos.filter((t) => t.status === 'in_progress');
  }, [todos]);

  const completedTodos = useMemo(() => {
    return todos.filter((t) => t.status === 'completed');
  }, [todos]);

  // Create a new todo
  const createTodo = useCallback(
    (input: TodoInput): ApiResponse<Todo> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      if (!input.task) {
        return { success: false, error: 'Task description is required' };
      }

      if (!input.dueDate) {
        return { success: false, error: 'Due date is required' };
      }

      const newTodo = todoStorage.create({
        task: input.task,
        description: input.description || '',
        dueDate: input.dueDate,
        status: input.status || 'pending',
        userId: user.id,
      });

      refresh();
      return { success: true, data: newTodo };
    },
    [user, refresh]
  );

  // Update a todo
  const updateTodo = useCallback(
    (id: string, updates: Partial<TodoInput>): ApiResponse<Todo> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      const existing = todoStorage.getById(id);
      if (!existing) {
        return { success: false, error: 'Todo not found' };
      }

      if (existing.userId !== user.id) {
        return { success: false, error: 'You can only edit your own todos' };
      }

      const updated = todoStorage.update(id, updates);
      if (!updated) {
        return { success: false, error: 'Failed to update todo' };
      }

      refresh();
      return { success: true, data: updated };
    },
    [user, refresh]
  );

  // Toggle todo status
  const toggleStatus = useCallback(
    (id: string): ApiResponse<Todo> => {
      const existing = todoStorage.getById(id);
      if (!existing) {
        return { success: false, error: 'Todo not found' };
      }

      const statusCycle: Record<TodoStatus, TodoStatus> = {
        pending: 'in_progress',
        in_progress: 'completed',
        completed: 'pending',
      };

      return updateTodo(id, { status: statusCycle[existing.status] });
    },
    [updateTodo]
  );

  // Delete a todo
  const deleteTodo = useCallback(
    (id: string): ApiResponse<void> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      const existing = todoStorage.getById(id);
      if (!existing) {
        return { success: false, error: 'Todo not found' };
      }

      if (existing.userId !== user.id) {
        return { success: false, error: 'You can only delete your own todos' };
      }

      todoStorage.delete(id);
      refresh();
      return { success: true };
    },
    [user, refresh]
  );

  // Get stats
  const stats = useMemo(
    () => ({
      total: todos.length,
      pending: pendingTodos.length,
      inProgress: inProgressTodos.length,
      completed: completedTodos.length,
    }),
    [todos, pendingTodos, inProgressTodos, completedTodos]
  );

  return {
    todos,
    pendingTodos,
    inProgressTodos,
    completedTodos,
    stats,
    createTodo,
    updateTodo,
    toggleStatus,
    deleteTodo,
    refresh,
  };
}