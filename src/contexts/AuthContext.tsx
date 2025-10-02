import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: Date;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Create demo user if doesn't exist
    const users = JSON.parse(localStorage.getItem('swipeedit_users') || '[]');
    const demoUser = users.find((u: any) => u.email === 'demo@swipeedit.se');
    if (!demoUser) {
      const newDemoUser = {
        id: 'demo-user',
        name: 'Demo Användare',
        email: 'demo@swipeedit.se',
        password: 'demo123',
        plan: 'pro' as const,
        createdAt: new Date(),
      };
      users.push(newDemoUser);
      localStorage.setItem('swipeedit_users', JSON.stringify(users));
    }

    // Check for existing session
    const storedUser = localStorage.getItem('swipeedit_user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
      } catch (error) {
        localStorage.removeItem('swipeedit_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check if user exists in mock database
      const users = JSON.parse(localStorage.getItem('swipeedit_users') || '[]');
      const existingUser = users.find((u: any) => u.email === email && u.password === password);

      if (existingUser) {
        const { password: _, ...userWithoutPassword } = existingUser;
        setUser(userWithoutPassword);
        localStorage.setItem('swipeedit_user', JSON.stringify(userWithoutPassword));
        setIsLoading(false);
        return true;
      } else {
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      setIsLoading(false);
      return false;
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check if user already exists
      const users = JSON.parse(localStorage.getItem('swipeedit_users') || '[]');
      const existingUser = users.find((u: any) => u.email === email);

      if (existingUser) {
        setIsLoading(false);
        return false; // User already exists
      }

      // Create new user
      const newUser = {
        id: `user-${Date.now()}`,
        name,
        email,
        password, // In real app, this would be hashed
        plan: 'free' as const,
        createdAt: new Date(),
      };

      // Save to mock database
      users.push(newUser);
      localStorage.setItem('swipeedit_users', JSON.stringify(users));

      // Log user in
      const { password: _, ...userWithoutPassword } = newUser;
      setUser(userWithoutPassword);
      localStorage.setItem('swipeedit_user', JSON.stringify(userWithoutPassword));

      setIsLoading(false);
      return true;
    } catch (error) {
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('swipeedit_user');
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('swipeedit_user', JSON.stringify(updatedUser));

      // Update in users database too
      const users = JSON.parse(localStorage.getItem('swipeedit_users') || '[]');
      const userIndex = users.findIndex((u: any) => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...updates };
        localStorage.setItem('swipeedit_users', JSON.stringify(users));
      }
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};