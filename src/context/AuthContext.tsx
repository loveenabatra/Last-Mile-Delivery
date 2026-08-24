import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types';
import { authService } from '../services/authService';
import { mockStorage, subscribeToStore } from '../services/mockStorage';
import { DEMO_USERS } from '../mock/data';

interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role?: UserRole;
  address?: string;
  assignedZone?: string;
  vehicleType?: string;
  vehicleNumber?: string;
}

interface AuthContextType {
  user: User | null;
  currentRole: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<User>;
  loginCustomer: (identifier: string, password?: string) => Promise<User>;
  loginAgent: (identifier: string, password?: string) => Promise<User>;
  loginAdmin: (identifier: string, password?: string) => Promise<User>;
  loginAsDemoRole: (role: UserRole) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
  updateUser: (updates: Partial<User>) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => mockStorage.getCurrentUser());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Subscribe to storage changes
  useEffect(() => {
    const unsubscribe = subscribeToStore(() => {
      const stored = mockStorage.getCurrentUser();
      setUser(stored);
    });
    return unsubscribe;
  }, []);

  const login = useCallback(async (email: string, password = '') => {
    setIsLoading(true);
    try {
      const loggedUser = await authService.login(email, password);
      setUser(loggedUser);
      return loggedUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginCustomer = useCallback(async (identifier: string, password = '') => {
    setIsLoading(true);
    try {
      const loggedUser = await authService.loginCustomer(identifier, password);
      setUser(loggedUser);
      return loggedUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginAgent = useCallback(async (identifier: string, password = '') => {
    setIsLoading(true);
    try {
      const loggedUser = await authService.loginAgent(identifier, password);
      setUser(loggedUser);
      return loggedUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginAdmin = useCallback(async (identifier: string, password = '') => {
    setIsLoading(true);
    try {
      const loggedUser = await authService.loginAdmin(identifier, password);
      setUser(loggedUser);
      return loggedUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginAsDemoRole = useCallback(async (role: UserRole) => {
    setIsLoading(true);
    try {
      const demoUser = await authService.loginAsDemoRole(role);
      setUser(demoUser);
      return demoUser;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const registered = await authService.registerCustomer(data);
      setUser(registered);
      return registered;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    let targetUser: User = DEMO_USERS.customer;
    if (role === 'ADMIN') targetUser = DEMO_USERS.admin;
    else if (role === 'AGENT') targetUser = DEMO_USERS.agent;

    mockStorage.setCurrentUser(targetUser);
    setUser(targetUser);
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    const updated = await authService.updateProfile(updates);
    mockStorage.setCurrentUser(updated);
    setUser(updated);
    return updated;
  }, []);

  const currentRole = user?.role || null;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        currentRole,
        isAuthenticated,
        isLoading,
        login,
        loginCustomer,
        loginAgent,
        loginAdmin,
        loginAsDemoRole,
        register,
        logout,
        switchRole,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
