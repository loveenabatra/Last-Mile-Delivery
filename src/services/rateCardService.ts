import { RateCard } from '../types';
import { apiRequest } from './apiClient';
import { mockStorage } from './mockStorage';

export const rateCardService = {
  async getRateCards(): Promise<RateCard[]> {
    try {
      const res = await apiRequest<{ success: boolean; data: RateCard[] }>('/rate-cards');
      if (res.data) {
        mockStorage.setRateCards(res.data);
        return res.data;
      }
    } catch {
      // ignore
    }
    return mockStorage.getRateCards();
  },

  async getAllRateCards(): Promise<RateCard[]> {
    return this.getRateCards();
  },

  async updateRateCard(rateCardId: string, updates: Partial<RateCard> | any): Promise<RateCard> {
    const cards = mockStorage.getRateCards();
    const idx = cards.findIndex((c) => c.id === rateCardId);
    if (idx === -1) throw new Error('Rate card not found');

    const updated = {
      ...cards[idx],
      ...updates,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    cards[idx] = updated;
    mockStorage.setRateCards(cards);
    return updated;
  },
};

// Backwards compatibility alias
export const mockRateCardService = rateCardService;
