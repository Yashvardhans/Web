/**
 * Custom hook for managing assignments
 */

import { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { assignmentStorage, classStorage, membershipStorage } from '@/lib/storage';
import type { Assignment, AssignmentInput, ApiResponse } from '@/types';

export function useAssignments() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Get all assignments from classes user has joined
  const userAssignments = useMemo(() => {
    if (!user) return [];
    const memberships = membershipStorage.getByUser(user.id);
    const classIds = memberships.map((m) => m.classId);
    return assignmentStorage.getByCollegeClasses(classIds).sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, refreshKey]);

  // Get assignments created by user
  const myAssignments = useMemo(() => {
    if (!user) return [];
    return assignmentStorage.getByUser(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, refreshKey]);

  // Get upcoming assignments (due in next 7 days)
  const upcomingAssignments = useMemo(() => {
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return userAssignments.filter((a) => {
      const dueDate = new Date(a.dueDate);
      return dueDate >= now && dueDate <= weekFromNow;
    });
  }, [userAssignments]);

  // Get overdue assignments
  const overdueAssignments = useMemo(() => {
    const now = new Date();
    return userAssignments.filter((a) => new Date(a.dueDate) < now);
  }, [userAssignments]);

  // Check if user can edit/delete an assignment
  const canEdit = useCallback(
    (assignment: Assignment): boolean => {
      return user?.id === assignment.createdById;
    },
    [user]
  );

  // Create a new assignment
  const createAssignment = useCallback(
    async (input: AssignmentInput): Promise<ApiResponse<Assignment>> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      if (!input.title || !input.classId || !input.dueDate) {
        return { success: false, error: 'Title, class, and due date are required' };
      }

      // Validate class membership
      if (!membershipStorage.isMember(user.id, input.classId)) {
        return { success: false, error: 'You must be a member of this class' };
      }

      // Handle image upload (convert to base64)
      let imageData: string | undefined;
      let imageName: string | undefined;

      if (input.image) {
        // Validate image type
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(input.image.type)) {
          return { success: false, error: 'Only JPEG, PNG, GIF, and WebP images are allowed' };
        }

        // Validate size (max 5MB)
        if (input.image.size > 5 * 1024 * 1024) {
          return { success: false, error: 'Image must be less than 5MB' };
        }

        // Convert to base64
        imageData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(input.image!);
        });
        imageName = input.image.name;
      }

      const newAssignment = assignmentStorage.create({
        title: input.title,
        description: input.description || '',
        classId: input.classId,
        professorName: input.professorName || '',
        dueDate: input.dueDate,
        imageData,
        imageName,
        createdById: user.id,
      });

      refresh();
      return { success: true, data: newAssignment };
    },
    [user, refresh]
  );

  // Update an assignment
  const updateAssignment = useCallback(
    async (id: string, input: Partial<AssignmentInput>): Promise<ApiResponse<Assignment>> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      const existing = assignmentStorage.getById(id);
      if (!existing) {
        return { success: false, error: 'Assignment not found' };
      }

      if (existing.createdById !== user.id) {
        return { success: false, error: 'Only the creator can edit this assignment' };
      }

      // Handle image update if provided
      let imageData = existing.imageData;
      let imageName = existing.imageName;

      if (input.image) {
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(input.image.type)) {
          return { success: false, error: 'Only JPEG, PNG, GIF, and WebP images are allowed' };
        }

        if (input.image.size > 5 * 1024 * 1024) {
          return { success: false, error: 'Image must be less than 5MB' };
        }

        imageData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(input.image!);
        });
        imageName = input.image.name;
      }

      const updated = assignmentStorage.update(id, {
        title: input.title || existing.title,
        description: input.description ?? existing.description,
        classId: input.classId || existing.classId,
        professorName: input.professorName ?? existing.professorName,
        dueDate: input.dueDate || existing.dueDate,
        imageData,
        imageName,
      });

      if (!updated) {
        return { success: false, error: 'Failed to update assignment' };
      }

      refresh();
      return { success: true, data: updated };
    },
    [user, refresh]
  );

  // Delete an assignment
  const deleteAssignment = useCallback(
    (id: string): ApiResponse<void> => {
      if (!user) {
        return { success: false, error: 'You must be logged in' };
      }

      const existing = assignmentStorage.getById(id);
      if (!existing) {
        return { success: false, error: 'Assignment not found' };
      }

      if (existing.createdById !== user.id) {
        return { success: false, error: 'Only the creator can delete this assignment' };
      }

      assignmentStorage.delete(id);
      refresh();
      return { success: true };
    },
    [user, refresh]
  );

  // Get class name for an assignment
  const getClassName = useCallback((classId: string): string => {
    const cls = classStorage.getById(classId);
    return cls?.name || 'Unknown Class';
  }, []);

  return {
    userAssignments,
    myAssignments,
    upcomingAssignments,
    overdueAssignments,
    canEdit,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    getClassName,
    refresh,
  };
}