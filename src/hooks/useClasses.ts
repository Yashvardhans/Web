/**
 * Custom hook for managing classes
 */

import { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { classStorage, membershipStorage } from '@/lib/storage';
import type { Class, ClassInput, ApiResponse } from '@/types';

export function useClasses() {
  const { user, college } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Get all classes in user's college
  const collegeClasses = useMemo(() => {
    if (!college) return [];
    return classStorage.getByCollege(college.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [college, refreshKey]);

  // Get user's memberships
  const userMemberships = useMemo(() => {
    if (!user) return [];
    return membershipStorage.getByUser(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, refreshKey]);

  // Get classes user has joined
  const userClasses = useMemo(() => {
    const memberClassIds = userMemberships.map((m) => m.classId);
    return collegeClasses.filter((c) => memberClassIds.includes(c.id));
  }, [collegeClasses, userMemberships]);

  // Get available classes (not yet joined)
  const availableClasses = useMemo(() => {
    const memberClassIds = userMemberships.map((m) => m.classId);
    return collegeClasses.filter((c) => !memberClassIds.includes(c.id));
  }, [collegeClasses, userMemberships]);

  // Check if user is member of a class
  const isMember = useCallback(
    (classId: string): boolean => {
      if (!user) return false;
      return membershipStorage.isMember(user.id, classId);
    },
    [user]
  );

  // Create a new class
  const createClass = useCallback(
    (input: ClassInput): ApiResponse<Class> => {
      if (!user || !college) {
        return { success: false, error: 'You must be logged in' };
      }

      if (!input.name || !input.professorName) {
        return { success: false, error: 'Class name and professor are required' };
      }

      const newClass = classStorage.create({
        name: input.name,
        professorName: input.professorName,
        collegeId: college.id,
        createdById: user.id,
      });

      // Auto-join the creator to the class
      membershipStorage.create({
        classId: newClass.id,
        userId: user.id,
      });

      refresh();
      return { success: true, data: newClass };
    },
    [user, college, refresh]
  );

  // Join a class
  const joinClass = useCallback(
    (classId: string): ApiResponse<void> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      if (membershipStorage.isMember(user.id, classId)) {
        return { success: false, error: 'Already a member of this class' };
      }

      membershipStorage.create({
        classId,
        userId: user.id,
      });

      refresh();
      return { success: true };
    },
    [user, refresh]
  );

  // Leave a class
  const leaveClass = useCallback(
    (classId: string): ApiResponse<void> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      const deleted = membershipStorage.delete(user.id, classId);
      if (!deleted) {
        return { success: false, error: 'Not a member of this class' };
      }

      refresh();
      return { success: true };
    },
    [user, refresh]
  );

  // Delete a class (only creator can delete)
  const deleteClass = useCallback(
    (classId: string): ApiResponse<void> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      const targetClass = classStorage.getById(classId);
      if (!targetClass) {
        return { success: false, error: 'Class not found' };
      }

      if (targetClass.createdById !== user.id) {
        return { success: false, error: 'Only the creator can delete this class' };
      }

      classStorage.delete(classId);
      refresh();
      return { success: true };
    },
    [user, refresh]
  );

  return {
    collegeClasses,
    userClasses,
    availableClasses,
    isMember,
    createClass,
    joinClass,
    leaveClass,
    deleteClass,
    refresh,
  };
}