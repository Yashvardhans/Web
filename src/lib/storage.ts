/**
 * LocalStorage utility functions for the College Assignment Tracker
 * Provides type-safe CRUD operations for all entities
 */

import type {
  User,
  College,
  Class,
  ClassMembership,
  Assignment,
  Todo,
  AuthSession,
} from '@/types';

// ============================================
// Storage Keys
// ============================================

const STORAGE_KEYS = {
  USERS: 'cat_users',
  COLLEGES: 'cat_colleges',
  CLASSES: 'cat_classes',
  CLASS_MEMBERSHIPS: 'cat_class_memberships',
  ASSIGNMENTS: 'cat_assignments',
  TODOS: 'cat_todos',
  SESSION: 'cat_session',
} as const;

// ============================================
// Generic Storage Helpers
// ============================================

/**
 * Get items from localStorage with type safety
 */
function getItems<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return [];
  }
}

/**
 * Set items to localStorage
 */
function setItems<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
}

/**
 * Generate a simple UUID-like ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a unique authorization ID (alphanumeric, 12 characters)
 */
export function generateAuthId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let authId = '';
  for (let i = 0; i < 12; i++) {
    authId += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return authId;
}

/**
 * Simple password hashing simulation (NOT secure - for demo only)
 * In production, use bcrypt on the server
 */
export function hashPassword(password: string): string {
  // Base64 encode with a simple salt prefix
  return btoa(`salt_${password}_pepper`);
}

/**
 * Verify password against hash
 */
export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// ============================================
// User Operations
// ============================================

export const userStorage = {
  getAll: (): User[] => getItems<User>(STORAGE_KEYS.USERS),

  getById: (id: string): User | undefined => {
    return userStorage.getAll().find((u) => u.id === id);
  },

  getByEmail: (email: string): User | undefined => {
    return userStorage.getAll().find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  getByUsername: (username: string): User | undefined => {
    return userStorage.getAll().find((u) => u.username.toLowerCase() === username.toLowerCase());
  },

  getByAuthId: (authId: string): User | undefined => {
    return userStorage.getAll().find((u) => u.authId === authId);
  },

  create: (user: Omit<User, 'id' | 'authId' | 'createdAt'>): User => {
    const users = userStorage.getAll();
    const newUser: User = {
      ...user,
      id: generateId(),
      authId: generateAuthId(),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    setItems(STORAGE_KEYS.USERS, users);
    return newUser;
  },

  update: (id: string, updates: Partial<User>): User | undefined => {
    const users = userStorage.getAll();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return undefined;
    users[index] = { ...users[index], ...updates };
    setItems(STORAGE_KEYS.USERS, users);
    return users[index];
  },
};

// ============================================
// College Operations
// ============================================

export const collegeStorage = {
  getAll: (): College[] => getItems<College>(STORAGE_KEYS.COLLEGES),

  getById: (id: string): College | undefined => {
    return collegeStorage.getAll().find((c) => c.id === id);
  },

  getByNameAndCode: (name: string, code: string): College | undefined => {
    return collegeStorage.getAll().find(
      (c) => c.name.toLowerCase() === name.toLowerCase() && c.code.toLowerCase() === code.toLowerCase()
    );
  },

  create: (college: Omit<College, 'id' | 'createdAt'>): College => {
    const colleges = collegeStorage.getAll();
    const newCollege: College = {
      ...college,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    colleges.push(newCollege);
    setItems(STORAGE_KEYS.COLLEGES, colleges);
    return newCollege;
  },
};

// ============================================
// Class Operations
// ============================================

export const classStorage = {
  getAll: (): Class[] => getItems<Class>(STORAGE_KEYS.CLASSES),

  getById: (id: string): Class | undefined => {
    return classStorage.getAll().find((c) => c.id === id);
  },

  getByCollege: (collegeId: string): Class[] => {
    return classStorage.getAll().filter((c) => c.collegeId === collegeId);
  },

  create: (classData: Omit<Class, 'id' | 'createdAt'>): Class => {
    const classes = classStorage.getAll();
    const newClass: Class = {
      ...classData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    classes.push(newClass);
    setItems(STORAGE_KEYS.CLASSES, classes);
    return newClass;
  },

  delete: (id: string): boolean => {
    const classes = classStorage.getAll();
    const filtered = classes.filter((c) => c.id !== id);
    if (filtered.length === classes.length) return false;
    setItems(STORAGE_KEYS.CLASSES, filtered);
    // Also delete related memberships and assignments
    membershipStorage.deleteByClass(id);
    assignmentStorage.deleteByClass(id);
    return true;
  },
};

// ============================================
// Class Membership Operations
// ============================================

export const membershipStorage = {
  getAll: (): ClassMembership[] => getItems<ClassMembership>(STORAGE_KEYS.CLASS_MEMBERSHIPS),

  getByUser: (userId: string): ClassMembership[] => {
    return membershipStorage.getAll().filter((m) => m.userId === userId);
  },

  getByClass: (classId: string): ClassMembership[] => {
    return membershipStorage.getAll().filter((m) => m.classId === classId);
  },

  isMember: (userId: string, classId: string): boolean => {
    return membershipStorage.getAll().some((m) => m.userId === userId && m.classId === classId);
  },

  create: (membership: Omit<ClassMembership, 'id' | 'joinedAt'>): ClassMembership => {
    const memberships = membershipStorage.getAll();
    const newMembership: ClassMembership = {
      ...membership,
      id: generateId(),
      joinedAt: new Date().toISOString(),
    };
    memberships.push(newMembership);
    setItems(STORAGE_KEYS.CLASS_MEMBERSHIPS, memberships);
    return newMembership;
  },

  delete: (userId: string, classId: string): boolean => {
    const memberships = membershipStorage.getAll();
    const filtered = memberships.filter((m) => !(m.userId === userId && m.classId === classId));
    if (filtered.length === memberships.length) return false;
    setItems(STORAGE_KEYS.CLASS_MEMBERSHIPS, filtered);
    return true;
  },

  deleteByClass: (classId: string): void => {
    const memberships = membershipStorage.getAll().filter((m) => m.classId !== classId);
    setItems(STORAGE_KEYS.CLASS_MEMBERSHIPS, memberships);
  },
};

// ============================================
// Assignment Operations
// ============================================

export const assignmentStorage = {
  getAll: (): Assignment[] => getItems<Assignment>(STORAGE_KEYS.ASSIGNMENTS),

  getById: (id: string): Assignment | undefined => {
    return assignmentStorage.getAll().find((a) => a.id === id);
  },

  getByClass: (classId: string): Assignment[] => {
    return assignmentStorage.getAll().filter((a) => a.classId === classId);
  },

  getByUser: (userId: string): Assignment[] => {
    return assignmentStorage.getAll().filter((a) => a.createdById === userId);
  },

  getByCollegeClasses: (classIds: string[]): Assignment[] => {
    return assignmentStorage.getAll().filter((a) => classIds.includes(a.classId));
  },

  create: (assignment: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>): Assignment => {
    const assignments = assignmentStorage.getAll();
    const now = new Date().toISOString();
    const newAssignment: Assignment = {
      ...assignment,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    assignments.push(newAssignment);
    setItems(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return newAssignment;
  },

  update: (id: string, updates: Partial<Assignment>): Assignment | undefined => {
    const assignments = assignmentStorage.getAll();
    const index = assignments.findIndex((a) => a.id === id);
    if (index === -1) return undefined;
    assignments[index] = {
      ...assignments[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setItems(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return assignments[index];
  },

  delete: (id: string): boolean => {
    const assignments = assignmentStorage.getAll();
    const filtered = assignments.filter((a) => a.id !== id);
    if (filtered.length === assignments.length) return false;
    setItems(STORAGE_KEYS.ASSIGNMENTS, filtered);
    return true;
  },

  deleteByClass: (classId: string): void => {
    const assignments = assignmentStorage.getAll().filter((a) => a.classId !== classId);
    setItems(STORAGE_KEYS.ASSIGNMENTS, assignments);
  },

  /**
   * Delete expired assignments (due date has passed)
   * This simulates the background task requirement
   */
  deleteExpired: (): number => {
    const assignments = assignmentStorage.getAll();
    const now = new Date();
    const valid = assignments.filter((a) => new Date(a.dueDate) >= now);
    const deleted = assignments.length - valid.length;
    if (deleted > 0) {
      setItems(STORAGE_KEYS.ASSIGNMENTS, valid);
    }
    return deleted;
  },
};

// ============================================
// Todo Operations
// ============================================

export const todoStorage = {
  getAll: (): Todo[] => getItems<Todo>(STORAGE_KEYS.TODOS),

  getById: (id: string): Todo | undefined => {
    return todoStorage.getAll().find((t) => t.id === id);
  },

  getByUser: (userId: string): Todo[] => {
    return todoStorage.getAll().filter((t) => t.userId === userId);
  },

  create: (todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): Todo => {
    const todos = todoStorage.getAll();
    const now = new Date().toISOString();
    const newTodo: Todo = {
      ...todo,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    todos.push(newTodo);
    setItems(STORAGE_KEYS.TODOS, todos);
    return newTodo;
  },

  update: (id: string, updates: Partial<Todo>): Todo | undefined => {
    const todos = todoStorage.getAll();
    const index = todos.findIndex((t) => t.id === id);
    if (index === -1) return undefined;
    todos[index] = {
      ...todos[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setItems(STORAGE_KEYS.TODOS, todos);
    return todos[index];
  },

  delete: (id: string): boolean => {
    const todos = todoStorage.getAll();
    const filtered = todos.filter((t) => t.id !== id);
    if (filtered.length === todos.length) return false;
    setItems(STORAGE_KEYS.TODOS, filtered);
    return true;
  },
};

// ============================================
// Session Operations
// ============================================

export const sessionStorage = {
  get: (): AuthSession | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (!data) return null;
      const session: AuthSession = JSON.parse(data);
      // Check if session is expired
      if (new Date(session.expiresAt) < new Date()) {
        sessionStorage.clear();
        return null;
      }
      return session;
    } catch {
      return null;
    }
  },

  set: (session: AuthSession): void => {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  },

  clear: (): void => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  createForUser: (userId: string): AuthSession => {
    const session: AuthSession = {
      userId,
      token: generateId(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    };
    sessionStorage.set(session);
    return session;
  },
};