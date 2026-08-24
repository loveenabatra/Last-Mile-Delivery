import { Zone, Area } from '../types';
import { apiRequest } from './apiClient';
import { mockStorage } from './mockStorage';

export const zoneService = {
  async getZones(): Promise<Zone[]> {
    try {
      const res = await apiRequest<{ success: boolean; data: Zone[] }>('/zones');
      if (res.data) {
        mockStorage.setZones(res.data);
        return res.data;
      }
    } catch {
      // ignore
    }
    return mockStorage.getZones();
  },

  async getAllZones(): Promise<Zone[]> {
    return this.getZones();
  },

  async getZoneById(id: string): Promise<Zone | null> {
    const list = await this.getZones();
    return list.find((z) => z.id === id) || null;
  },

  async addZone(input: {
    name: string;
    code: string;
    city: string;
    description?: string;
    color?: string;
    areas?: string[];
    isActive?: boolean;
  }): Promise<Zone> {
    const zones = mockStorage.getZones();
    const areaList = input.areas || [];
    const newZone: Zone = {
      id: `zone-${Date.now()}`,
      name: input.name,
      code: input.code.toUpperCase(),
      city: input.city,
      color: input.color || '#3B82F6',
      areaCount: areaList.length,
      activeAgentsCount: 0,
      activeOrdersCount: 0,
      areas: areaList,
      status: input.isActive === false ? 'INACTIVE' : 'ACTIVE',
    };
    zones.push(newZone);
    mockStorage.setZones(zones);
    return newZone;
  },

  async createZone(input: any): Promise<Zone> {
    return this.addZone(input);
  },

  async toggleZoneStatus(zoneId: string): Promise<Zone> {
    const zones = mockStorage.getZones();
    const idx = zones.findIndex((z) => z.id === zoneId);
    if (idx === -1) throw new Error('Zone not found');

    const zone = { ...zones[idx] };
    zone.status = zone.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    zones[idx] = zone;
    mockStorage.setZones(zones);
    return zone;
  },

  async getAreas(filters?: { zoneId?: string; search?: string }): Promise<Area[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.zoneId) params.append('zoneId', filters.zoneId);
      const res = await apiRequest<{ success: boolean; data: Area[] }>(`/zones/areas?${params.toString()}`);
      if (res.data) {
        mockStorage.setAreas(res.data);
        return res.data;
      }
    } catch {
      // ignore
    }

    let list = mockStorage.getAreas();
    if (filters?.zoneId) list = list.filter((a) => a.zoneId === filters.zoneId);
    if (filters?.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter((a) => a.name.toLowerCase().includes(q) || a.pincode.includes(q));
    }
    return list;
  },

  async getAllAreas(): Promise<Area[]> {
    return this.getAreas();
  },

  async addArea(input: {
    name: string;
    pincode: string;
    zoneId: string;
    latitude?: number;
    longitude?: number;
    isActive?: boolean;
  }): Promise<Area> {
    const zones = mockStorage.getZones();
    const zone = zones.find((z) => z.id === input.zoneId) || zones[0];
    const areas = mockStorage.getAreas();

    const newArea: Area = {
      id: `area-${Date.now()}`,
      name: input.name,
      pincode: input.pincode,
      zoneId: zone.id,
      zoneName: zone.name,
      status: input.isActive === false ? 'INACTIVE' : 'ACTIVE',
    };

    areas.unshift(newArea);
    mockStorage.setAreas(areas);
    return newArea;
  },

  async createArea(input: any): Promise<Area> {
    return this.addArea(input);
  },

  async deleteArea(areaId: string): Promise<void> {
    let areas = mockStorage.getAreas();
    areas = areas.filter((a) => a.id !== areaId);
    mockStorage.setAreas(areas);
  },
};

// Backwards compatibility alias
export const mockZoneService = zoneService;
