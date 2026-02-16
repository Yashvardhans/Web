/**
 * Type definitions for the College Assignment Tracker
 * All entities used throughout the application
 */

// ============================================
// User & Authentication Types
// ============================================

export interface User {
  id: string;
  authId: string; // Unique authorization ID for the user
  name: string;
  username: string;
  email: string;
  passwordHash: string; // Simulated hash (base64 encoded)
  collegeId: string;
  collegeIdImage?: string; // Base64 encoded college ID image
  createdAt: string;
}

export interface UserPublicProfile {
  id: string;
  name: string;
  username: string;
  collegeName: string;
}

export interface AuthSession {
  userId: string;
  token: string; // Simple session token
  expiresAt: string;
}

// ============================================
// College Types
// ============================================

export interface College {
  id: string;
  name: string;
  code: string; // Unique identifier like "MIT-01"
  createdAt: string;
}

// ============================================
// Class Types
// ============================================

export interface Class {
  id: string;
  name: string;
  professorName: string;
  collegeId: string;
  createdById: string;
  createdAt: string;
}

export interface ClassMembership {
  id: string;
  classId: string;
  userId: string;
  joinedAt: string;
}

// ============================================
// Assignment Types
// ============================================

export interface Assignment {
  id: string;
  title: string;
  description: string;
  classId: string;
  professorName: string;
  dueDate: string; // ISO date string
  imageData?: string; // Base64 encoded image (localStorage limitation)
  imageName?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Private To-Do Types
// ============================================

export type TodoStatus = 'pending' | 'in_progress' | 'completed';

export interface Todo {
  id: string;
  task: string;
  description: string;
  dueDate: string;
  status: TodoStatus;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Form Input Types (for validation)
// ============================================

export interface SignupInput {
  name: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  collegeName: string;
  collegeCode: string;
  collegeIdImage?: string; // Base64 encoded college ID image
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ClassInput {
  name: string;
  professorName: string;
}

export interface AssignmentInput {
  title: string;
  description: string;
  classId: string;
  professorName: string;
  dueDate: string;
  image?: File;
}

export interface TodoInput {
  task: string;
  description: string;
  dueDate: string;
  status: TodoStatus;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================
// Dashboard Stats
// ============================================

export interface DashboardStats {
  totalClasses: number;
  totalAssignments: number;
  upcomingAssignments: number;
  completedTodos: number;
  pendingTodos: number;
}