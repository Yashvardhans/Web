/**
 * Authentication Context
 * Provides auth state and methods throughout the app
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, College, SignupInput, LoginInput, ApiResponse } from '@/types';
import {
  userStorage,
  collegeStorage,
  sessionStorage as authSessionStorage,
  hashPassword,
  verifyPassword,
  membershipStorage,
  assignmentStorage,
} from '@/lib/storage';

interface AuthContextType {
  user: User | null;
  college: College | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => ApiResponse<User>;
  signup: (input: SignupInput) => ApiResponse<User>;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [college, setCollege] = useState<College | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Clean up expired assignments on app start (simulates background task)
  useEffect(() => {
    const deleted = assignmentStorage.deleteExpired();
    if (deleted > 0) {
      console.log(`[Cleanup] Deleted ${deleted} expired assignments`);
    }
  }, []);

  // Load session on mount
  useEffect(() => {
    const session = authSessionStorage.get();
    if (session) {
      const foundUser = userStorage.getById(session.userId);
      if (foundUser) {
        setUser(foundUser);
        const foundCollege = collegeStorage.getById(foundUser.collegeId);
        setCollege(foundCollege || null);
      }
    }
    setIsLoading(false);
  }, []);

  const refreshUser = useCallback(() => {
    if (user) {
      const updatedUser = userStorage.getById(user.id);
      if (updatedUser) {
        setUser(updatedUser);
      }
    }
  }, [user]);

  const login = useCallback((input: LoginInput): ApiResponse<User> => {
    const { email, password } = input;

    // Validate input
    if (!email || !password) {
      return { success: false, error: 'Email and password are required' };
    }

    // Find user by email
    const foundUser = userStorage.getByEmail(email);
    if (!foundUser) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Verify password
    if (!verifyPassword(password, foundUser.passwordHash)) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Create session
    authSessionStorage.createForUser(foundUser.id);

    // Set state
    setUser(foundUser);
    const foundCollege = collegeStorage.getById(foundUser.collegeId);
    setCollege(foundCollege || null);

    return { success: true, data: foundUser };
  }, []);

  const signup = useCallback((input: SignupInput): ApiResponse<User> => {
    const { name, username, email, password, confirmPassword, collegeName, collegeCode, collegeIdImage } = input;

    // Validate required fields
    if (!name || !username || !email || !password || !collegeName || !collegeCode) {
      return { success: false, error: 'All fields are required' };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { success: false, error: 'Invalid email format' };
    }

    // Validate password
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    if (password !== confirmPassword) {
      return { success: false, error: 'Passwords do not match' };
    }

    // Check if email already exists
    if (userStorage.getByEmail(email)) {
      return { success: false, error: 'Email already registered' };
    }

    // Check if username already exists
    if (userStorage.getByUsername(username)) {
      return { success: false, error: 'Username already taken' };
    }

    // Find or create college
    let targetCollege = collegeStorage.getByNameAndCode(collegeName, collegeCode);
    if (!targetCollege) {
      targetCollege = collegeStorage.create({
        name: collegeName,
        code: collegeCode.toUpperCase(),
      });
      console.log(`[Signup] Created new college: ${targetCollege.name}`);
    }

    // Create user with optional college ID image
    const newUser = userStorage.create({
      name,
      username,
      email,
      passwordHash: hashPassword(password),
      collegeId: targetCollege.id,
      collegeIdImage,
    });

    // Create session
    authSessionStorage.createForUser(newUser.id);

    // Set state
    setUser(newUser);
    setCollege(targetCollege);

    return { success: true, data: newUser };
  }, []);

  const logout = useCallback(() => {
    authSessionStorage.clear();
    setUser(null);
    setCollege(null);
  }, []);

  const value: AuthContextType = {
    user,
    college,
    isLoading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}