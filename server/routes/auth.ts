import { Router, Request, Response } from 'express';
import { UserModel, AgentModel } from '../models/index.js';
import { memoryStore, getDatabaseStatus } from '../db/connection.js';
import { UserRole } from '../../src/types/index.js';

export const authRouter = Router();

// GET /api/auth/users - Get all registered users from database
authRouter.get('/users', async (req: Request, res: Response) => {
  try {
    const { role } = req.query;
    const dbStatus = getDatabaseStatus();

    let users: any[] = [];
    if (dbStatus.isConnected) {
      const filter: any = {};
      if (role && role !== 'ALL') filter.role = role;
      users = await UserModel.find(filter).select('-password').sort({ createdAt: -1 });
    } else {
      users = memoryStore.users.map((u) => {
        const { password, ...rest } = u;
        return rest;
      });
      if (role && role !== 'ALL') {
        users = users.filter((u) => u.role === role);
      }
    }

    return res.json({ success: true, count: users.length, data: users });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email or phone number is required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const dbStatus = getDatabaseStatus();

    let user: any = null;

    if (dbStatus.isConnected) {
      user = await UserModel.findOne({
        $or: [
          { email: cleanEmail },
          { phone: cleanEmail },
          { id: cleanEmail },
          { name: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } },
        ],
      });
    }

    if (!user) {
      user = memoryStore.users.find(
        (u) =>
          u.email.toLowerCase() === cleanEmail ||
          u.phone?.replace(/\s+/g, '') === cleanEmail.replace(/\s+/g, '') ||
          u.id.toLowerCase() === cleanEmail ||
          u.name.toLowerCase() === cleanEmail
      );
    }

    // If user is found, check password if provided
    if (user) {
      if (password && user.password && user.password !== 'securePassword123' && user.password !== password) {
        return res.status(401).json({ error: 'Incorrect password for this account.' });
      }
    } else {
      // Auto-register new user directly to database if not found
      const role: UserRole = cleanEmail.includes('admin')
        ? 'ADMIN'
        : cleanEmail.includes('agent') || cleanEmail.includes('fleet') || cleanEmail.includes('rider')
        ? 'AGENT'
        : 'CUSTOMER';

      const userName = cleanEmail.includes('@')
        ? cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
        : cleanEmail;

      const newUser = {
        id: `usr-${Date.now()}`,
        name: userName,
        email: cleanEmail.includes('@') ? cleanEmail : `${cleanEmail}@lastmile.com`,
        password: password || 'securePassword123',
        phone: '+91 98765 43210',
        role,
        avatar:
          role === 'ADMIN'
            ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
            : role === 'AGENT'
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        address: 'Bangalore Central Hub, Residency Road, Indiranagar',
        zoneId: 'zone-1',
        assignedZone: 'Zone A (Central Metro)',
        createdAt: new Date().toISOString().split('T')[0],
      };

      if (dbStatus.isConnected) {
        user = await UserModel.create(newUser);
      } else {
        memoryStore.users.push(newUser);
        user = newUser;
      }
    }

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || '+91 98765 43210',
        role: user.role,
        avatar: user.avatar,
        address: user.address || 'Residency Road, Indiranagar',
        zoneId: user.zoneId || 'zone-1',
        assignedZone: user.assignedZone || 'Zone A (Central Metro)',
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    console.error('Auth login error:', err);
    return res.status(500).json({ error: err.message || 'Login failed' });
  }
});

// POST /api/auth/demo-login
authRouter.post('/demo-login', async (req: Request, res: Response) => {
  try {
    const { role } = req.body;
    const targetRole: UserRole = role || 'CUSTOMER';
    const dbStatus = getDatabaseStatus();

    let user: any = null;
    if (dbStatus.isConnected) {
      user = await UserModel.findOne({ role: targetRole }).sort({ createdAt: 1 });
    }

    if (!user) {
      user = memoryStore.users.find((u) => u.role === targetRole);
    }

    if (!user) {
      return res.status(404).json({ error: `No active ${targetRole} user in database.` });
    }

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        address: user.address,
        zoneId: user.zoneId,
        assignedZone: user.assignedZone,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register
authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, role = 'CUSTOMER', address, zoneId, assignedZone, vehicleType, vehicleNumber } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const dbStatus = getDatabaseStatus();

    // Check if user already exists
    let existingUser: any = null;
    if (dbStatus.isConnected) {
      existingUser = await UserModel.findOne({ email: cleanEmail });
    } else {
      existingUser = memoryStore.users.find((u) => u.email === cleanEmail);
    }

    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email address already exists. Please sign in.' });
    }

    const avatarUrl =
      role === 'ADMIN'
        ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
        : role === 'AGENT'
        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    const newUser = {
      id: `usr-${Date.now()}`,
      name: String(name).trim(),
      email: cleanEmail,
      phone: phone ? String(phone).trim() : '+91 98765 43210',
      password: password ? String(password) : 'securePassword123',
      role: (role as UserRole) || 'CUSTOMER',
      address: address ? String(address).trim() : 'Flat 101, Residency Road, Indiranagar, Bangalore',
      zoneId: zoneId || 'zone-1',
      assignedZone: assignedZone || 'Zone A (Central Metro)',
      avatar: avatarUrl,
      createdAt: new Date().toISOString().split('T')[0],
    };

    if (dbStatus.isConnected) {
      await UserModel.create(newUser);

      // If registered as an AGENT, also create the agent record in AgentModel
      if (role === 'AGENT') {
        const newAgentRecord = {
          id: `agt-${Date.now()}`,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          avatar: avatarUrl,
          zoneId: newUser.zoneId,
          zoneName: newUser.assignedZone,
          isAvailable: true,
          status: 'ONLINE',
          vehicleType: vehicleType || 'ELECTRIC_SCOOTER',
          vehicleNumber: vehicleNumber || `KA-01-LM-${Math.floor(1000 + Math.random() * 9000)}`,
          rating: 5.0,
          currentCoords: { lat: 12.9716, lng: 77.5946 },
          currentLocationName: `${newUser.assignedZone} Hub`,
          activeDeliveriesCount: 0,
          completedTodayCount: 0,
          failedTodayCount: 0,
          totalCompletedCount: 0,
          joinedDate: newUser.createdAt,
        };
        await AgentModel.create(newAgentRecord);
      }
    } else {
      memoryStore.users.unshift(newUser);
      if (role === 'AGENT') {
        memoryStore.agents.unshift({
          id: `agt-${Date.now()}`,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          avatar: avatarUrl,
          zoneId: newUser.zoneId,
          zoneName: newUser.assignedZone,
          isAvailable: true,
          status: 'ONLINE',
          vehicleType: vehicleType || 'ELECTRIC_SCOOTER',
          vehicleNumber: vehicleNumber || `KA-01-LM-${Math.floor(1000 + Math.random() * 9000)}`,
          rating: 5.0,
          currentCoords: { lat: 12.9716, lng: 77.5946 },
          currentLocationName: `${newUser.assignedZone} Hub`,
          activeDeliveriesCount: 0,
          completedTodayCount: 0,
          failedTodayCount: 0,
          totalCompletedCount: 0,
          joinedDate: newUser.createdAt,
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully in database.',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        avatar: newUser.avatar,
        address: newUser.address,
        zoneId: newUser.zoneId,
        assignedZone: newUser.assignedZone,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

// PATCH /api/auth/profile - Update user profile in database
authRouter.patch('/profile', async (req: Request, res: Response) => {
  try {
    const { id, name, phone, address, avatar, assignedZone, zoneId } = req.body;
    if (!id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const dbStatus = getDatabaseStatus();
    let updatedUser: any = null;

    if (dbStatus.isConnected) {
      updatedUser = await UserModel.findOneAndUpdate(
        { id },
        {
          $set: {
            ...(name ? { name } : {}),
            ...(phone ? { phone } : {}),
            ...(address ? { address } : {}),
            ...(avatar ? { avatar } : {}),
            ...(assignedZone ? { assignedZone } : {}),
            ...(zoneId ? { zoneId } : {}),
          },
        },
        { new: true }
      ).select('-password');
    } else {
      const idx = memoryStore.users.findIndex((u) => u.id === id);
      if (idx >= 0) {
        if (name) memoryStore.users[idx].name = name;
        if (phone) memoryStore.users[idx].phone = phone;
        if (address) memoryStore.users[idx].address = address;
        if (avatar) memoryStore.users[idx].avatar = avatar;
        if (assignedZone) memoryStore.users[idx].assignedZone = assignedZone;
        if (zoneId) memoryStore.users[idx].zoneId = zoneId;
        updatedUser = memoryStore.users[idx];
      }
    }

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ success: true, user: updatedUser });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
