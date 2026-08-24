import mongoose from 'mongoose';
import { INITIAL_ZONES, INITIAL_AREAS, INITIAL_RATE_CARDS, INITIAL_ORDERS, INITIAL_AGENTS, INITIAL_CUSTOMERS, DEMO_USERS } from '../../src/mock/data.js';

let isConnected = false;
let isInMemoryFallback = false;

export const INITIAL_DB_USERS = [
  {
    id: 'usr-cust-1',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@gmail.com',
    phone: '+91 98765 43210',
    password: 'securePassword123',
    role: 'CUSTOMER',
    address: 'Flat 402, Green Glen Layout, Bellandur, Bangalore 560103',
    zoneId: 'zone-1',
    assignedZone: 'Zone A (Central Metro)',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: '2025-01-10',
  },
  {
    id: 'usr-cust-2',
    name: 'Neha Radhakrishnan',
    email: 'neha.r@outlook.com',
    phone: '+91 98765 43211',
    password: 'securePassword123',
    role: 'CUSTOMER',
    address: 'House No 12, 4th Main, Indiranagar 100ft Road, Bangalore 560038',
    zoneId: 'zone-2',
    assignedZone: 'Zone B (South Corridor)',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2025-01-12',
  },
  {
    id: 'usr-cust-3',
    name: 'Vertex Technologies HQ',
    email: 'logistics@vertextech.in',
    phone: '+91 98765 43212',
    password: 'securePassword123',
    role: 'CUSTOMER',
    address: 'Block 5, Tech Park, Outer Ring Road, Mahadevapura, Bangalore 560048',
    zoneId: 'zone-3',
    assignedZone: 'Zone C (North Suburban)',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    createdAt: '2025-01-14',
  },
  {
    id: 'usr-agt-1',
    name: 'Karthik Raja',
    email: 'karthik.raja@lastmile.io',
    phone: '+91 98401 11223',
    password: 'securePassword123',
    role: 'AGENT',
    address: 'Zone A Operations Dock, MG Road, Bangalore 560001',
    zoneId: 'zone-1',
    assignedZone: 'Zone A (Central Metro)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-11-01',
  },
  {
    id: 'usr-agt-2',
    name: 'Priya Sundaram',
    email: 'priya.s@lastmile.io',
    phone: '+91 98402 22334',
    password: 'securePassword123',
    role: 'AGENT',
    address: 'Zone B Delivery Hub, Koramangala 5th Block, Bangalore 560095',
    zoneId: 'zone-2',
    assignedZone: 'Zone B (South Corridor)',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-11-05',
  },
  {
    id: 'usr-agt-3',
    name: 'Vikram Singh',
    email: 'vikram.singh@fleet.lastmile.com',
    phone: '+91 98765 43220',
    password: 'securePassword123',
    role: 'AGENT',
    address: 'Zone C Fleet Station, Hebbal, Bangalore 560024',
    zoneId: 'zone-3',
    assignedZone: 'Zone C (North Suburban)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-10-15',
  },
  {
    id: 'usr-adm-1',
    name: 'Rajesh Sharma',
    email: 'admin@lastmile.com',
    phone: '+91 98110 99887',
    password: 'securePassword123',
    role: 'ADMIN',
    address: 'Central Logistics Dispatch Command, 1st Floor, Residency Road, Bangalore 560025',
    zoneId: 'zone-1',
    assignedZone: 'Zone A (Central Metro)',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-09-01',
  },
  {
    id: 'usr-adm-2',
    name: 'Divyesh (Operations Lead)',
    email: 'operations@lastmile.io',
    phone: '+91 98111 88776',
    password: 'securePassword123',
    role: 'ADMIN',
    address: 'Operations Command Center, Outer Ring Road Hub, Bangalore 560103',
    zoneId: 'zone-2',
    assignedZone: 'Zone B (South Corridor)',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-09-05',
  },
];

// In-memory store when MongoDB is not connected or during connection initialization
export const memoryStore = {
  users: [...INITIAL_DB_USERS],
  customers: [...INITIAL_CUSTOMERS],
  orders: [...INITIAL_ORDERS],
  agents: [...INITIAL_AGENTS],
  zones: [...INITIAL_ZONES],
  areas: [...INITIAL_AREAS],
  rateCards: [...INITIAL_RATE_CARDS],
  notifications: [] as any[],
  auditLogs: [] as any[],
};

// Helper to sanitize and URL-encode MongoDB connection strings
export function sanitizeMongoUri(rawUri: string): string {
  if (!rawUri || typeof rawUri !== 'string') return '';
  const trimmed = rawUri.trim();

  // Match mongodb:// or mongodb+srv://
  const protocolMatch = trimmed.match(/^(mongodb(?:\+srv)?:\/\/)(.*)$/);
  if (!protocolMatch) return trimmed;

  const protocol = protocolMatch[1];
  const rest = protocolMatch[2];

  // The credentials section ends at the LAST '@' before the host name
  const atIndex = rest.lastIndexOf('@');
  if (atIndex === -1) {
    return trimmed;
  }

  const credentialsPart = rest.substring(0, atIndex);
  const hostAndRest = rest.substring(atIndex + 1);

  const colonIndex = credentialsPart.indexOf(':');
  if (colonIndex === -1) {
    try {
      const safeUser = encodeURIComponent(decodeURIComponent(credentialsPart));
      return `${protocol}${safeUser}@${hostAndRest}`;
    } catch {
      return `${protocol}${encodeURIComponent(credentialsPart)}@${hostAndRest}`;
    }
  }

  const user = credentialsPart.substring(0, colonIndex);
  const pass = credentialsPart.substring(colonIndex + 1);

  let safeUser = user;
  let safePass = pass;

  try {
    safeUser = encodeURIComponent(decodeURIComponent(user));
  } catch {
    safeUser = encodeURIComponent(user);
  }

  try {
    safePass = encodeURIComponent(decodeURIComponent(pass));
  } catch {
    safePass = encodeURIComponent(pass);
  }

  return `${protocol}${safeUser}:${safePass}@${hostAndRest}`;
}

export async function connectToDatabase(): Promise<{ isConnected: boolean; mode: 'mongodb' | 'memory'; error?: string }> {
  const rawUri = process.env.MONGODB_URI;

  if (!rawUri || rawUri.trim() === '' || rawUri.includes('YOUR_MONGODB_URI')) {
    console.log('ℹ️ [Database] MONGODB_URI is not set in environment. Running with in-memory database store with full real dataset.');
    isInMemoryFallback = true;
    return { isConnected: true, mode: 'memory' };
  }

  if (isConnected && mongoose.connection.readyState === 1) {
    return { isConnected: true, mode: 'mongodb' };
  }

  const sanitizedUri = sanitizeMongoUri(rawUri);

  try {
    console.log('🔌 [Database] Connecting to MongoDB...');
    await mongoose.connect(sanitizedUri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
    });
    isConnected = true;
    isInMemoryFallback = false;
    console.log('✅ [Database] Successfully connected to MongoDB cluster.');

    // Seed collections if they are empty
    await seedDatabaseIfEmpty();

    return { isConnected: true, mode: 'mongodb' };
  } catch (err: any) {
    if (sanitizedUri !== rawUri) {
      try {
        console.log('🔌 [Database] Retrying with standard URI parameters...');
        await mongoose.connect(rawUri, {
          serverSelectionTimeoutMS: 5000,
        });
        isConnected = true;
        isInMemoryFallback = false;
        console.log('✅ [Database] Successfully connected to MongoDB cluster.');
        await seedDatabaseIfEmpty();
        return { isConnected: true, mode: 'mongodb' };
      } catch (retryErr: any) {
        console.warn(`⚠️ [Database] MongoDB connection failed (${err.message}). Operating with in-memory state.`);
      }
    } else {
      console.warn(`⚠️ [Database] MongoDB connection failed (${err.message}). Operating with in-memory state.`);
    }

    isInMemoryFallback = true;
    return { isConnected: false, mode: 'memory', error: err.message };
  }
}

export function getDatabaseStatus() {
  return {
    isConnected: isConnected && !isInMemoryFallback,
    mode: isInMemoryFallback ? 'memory' : 'mongodb',
    mongooseReadyState: mongoose.connection.readyState,
  };
}

async function seedDatabaseIfEmpty() {
  try {
    const { UserModel, OrderModel, AgentModel, ZoneModel, AreaModel, RateCardModel } = await import('../models/index.js');
    
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      console.log('🌱 [Database] Seeding initial Users with authentic profiles...');
      await UserModel.insertMany(INITIAL_DB_USERS);
    }

    const zoneCount = await ZoneModel.countDocuments();
    if (zoneCount === 0) {
      console.log('🌱 [Database] Seeding initial Zones & Areas...');
      await ZoneModel.insertMany(INITIAL_ZONES);
      await AreaModel.insertMany(INITIAL_AREAS);
    }

    const rateCardCount = await RateCardModel.countDocuments();
    if (rateCardCount === 0) {
      console.log('🌱 [Database] Seeding initial Rate Cards...');
      await RateCardModel.insertMany(INITIAL_RATE_CARDS);
    }

    const agentCount = await AgentModel.countDocuments();
    if (agentCount === 0) {
      console.log('🌱 [Database] Seeding initial Agents...');
      await AgentModel.insertMany(INITIAL_AGENTS);
    }

    const orderCount = await OrderModel.countDocuments();
    if (orderCount === 0) {
      console.log('🌱 [Database] Seeding initial Orders...');
      await OrderModel.insertMany(INITIAL_ORDERS);
    }
  } catch (seedErr: any) {
    console.warn('⚠️ [Database] Seeding warning:', seedErr.message);
  }
}
