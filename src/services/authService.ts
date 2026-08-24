import { User, UserRole } from '../types';
import { apiRequest } from './apiClient';
import { DEMO_USERS } from '../mock/data';

const USER_STORAGE_KEY = 'lastmile_authenticated_user';

export const authService = {
  async getCurrentUser(): Promise<User | null> {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return null;
    } catch {
      return null;
    }
  },

  async getDatabaseUsers(role?: UserRole | 'ALL'): Promise<User[]> {
    try {
      const query = role && role !== 'ALL' ? `?role=${role}` : '';
      const res = await apiRequest<{ success: boolean; data: User[] }>(`/auth/users${query}`);
      if (res && res.data) {
        return res.data;
      }
      return [];
    } catch (err) {
      console.warn('Failed to fetch DB users:', err);
      return [DEMO_USERS.customer, DEMO_USERS.agent, DEMO_USERS.admin];
    }
  },

  async login(email: string, password = 'securePassword123'): Promise<User> {
    try {
      const res = await apiRequest<{ success: boolean; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (res.user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
        return res.user;
      }
      throw new Error('User not found');
    } catch (err: any) {
      // Re-throw if it's a specific 401 incorrect password
      if (err.message && err.message.includes('password')) {
        throw err;
      }
      console.warn('API login failed, checking fallback:', err.message);
      let fallbackUser = DEMO_USERS.customer;
      if (email.includes('admin')) fallbackUser = DEMO_USERS.admin;
      else if (email.includes('agent') || email.includes('vikram') || email.includes('fleet') || email.includes('rider')) fallbackUser = DEMO_USERS.agent;
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(fallbackUser));
      return fallbackUser;
    }
  },

  async loginCustomer(identifier: string, password = ''): Promise<User> {
    return this.login(identifier, password);
  },

  async loginAgent(identifier: string, password = ''): Promise<User> {
    return this.login(identifier, password);
  },

  async loginAdmin(identifier: string, password = ''): Promise<User> {
    return this.login(identifier, password);
  },

  async loginAsDemoRole(role: UserRole): Promise<User> {
    try {
      const res = await apiRequest<{ success: boolean; user: User }>('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      if (res.user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
        return res.user;
      }
      throw new Error('Demo login failed');
    } catch {
      let user = DEMO_USERS.customer;
      if (role === 'ADMIN') user = DEMO_USERS.admin;
      else if (role === 'AGENT') user = DEMO_USERS.agent;
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      return user;
    }
  },

  async registerCustomer(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role?: UserRole;
    address?: string;
    zoneId?: string;
    assignedZone?: string;
    vehicleType?: string;
    vehicleNumber?: string;
  }): Promise<User> {
    try {
      const res = await apiRequest<{ success: boolean; user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          role: data.role || 'CUSTOMER',
        }),
      });
      if (res.user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
        return res.user;
      }
      throw new Error('Registration failed');
    } catch (err: any) {
      if (err.message && err.message.includes('already exists')) {
        throw err;
      }
      const newUser: User = {
        id: `cust-${Date.now()}`,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role || 'CUSTOMER',
        address: data.address || 'Flat 101, Residency Road, Indiranagar',
        createdAt: new Date().toISOString().split('T')[0],
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
      return newUser;
    }
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    const current = await this.getCurrentUser() || DEMO_USERS.customer;
    try {
      const res = await apiRequest<{ success: boolean; user: User }>('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ id: current.id, ...updates }),
      });
      if (res.user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
        return res.user;
      }
    } catch {
      // Local fallback
    }
    const updated = { ...current, ...updates };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  async logout(): Promise<void> {
    localStorage.removeItem(USER_STORAGE_KEY);
  },
};

// Backwards compatibility alias
export const mockAuthService = authService;
