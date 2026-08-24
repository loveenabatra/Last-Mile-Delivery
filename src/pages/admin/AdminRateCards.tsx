import React, { useState, useEffect } from 'react';
import {
  Calculator,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { mockRateCardService } from '../../services/rateCardService';
import { mockOrderService } from '../../services/orderService';
import { useToast } from '../../context/ToastContext';
import { RateCard, OrderType } from '../../types';

interface AdminRateCardsProps {
  onNavigate: (route: string) => void;
}

export const AdminRateCards: React.FC<AdminRateCardsProps> = ({ onNavigate }) => {
  const { success } = useToast();
  const [rateCards, setRateCards] = useState<RateCard[]>([]);
  const [activeType, setActiveType] = useState<OrderType>('B2C');

  // Interactive Sandbox Simulator State
  const [testWeight, setTestWeight] = useState<number>(2.5);
  const [testL, setTestL] = useState<number>(30);
  const [testW, setTestW] = useState<number>(25);
  const [testH, setTestH] = useState<number>(20);
  const [testIsInterZone, setTestIsInterZone] = useState<boolean>(true);
  const [testPayment, setTestPayment] = useState<'PREPAID' | 'COD'>('COD');

  const activeCard = rateCards.find((r) => r.category === activeType) || rateCards[0];

  useEffect(() => {
    mockRateCardService.getAllRateCards().then(setRateCards);
  }, []);

  const handleUpdateCardField = async (field: keyof RateCard, val: any) => {
    if (!activeCard) return;
    const updated = await mockRateCardService.updateRateCard(activeCard.id, { [field]: val });
    setRateCards((prev) => prev.map((rc) => (rc.id === updated.id ? updated : rc)));
    success('Rate Card Updated', `Updated ${String(field)} for ${activeType} tier.`);
  };

  const handleUpdateSlabRate = async (slabIdx: number, field: 'intraZoneRate' | 'interZoneRate', val: number) => {
    if (!activeCard) return;
    const newSlabs = [...activeCard.slabs];
    newSlabs[slabIdx] = { ...newSlabs[slabIdx], [field]: val };
    const updated = await mockRateCardService.updateRateCard(activeCard.id, { slabs: newSlabs });
    setRateCards((prev) => prev.map((rc) => (rc.id === updated.id ? updated : rc)));
    success('Slab Rate Updated', `Updated ${field} for slab.`);
  };

  // Simulate pricing calculation live
  const pkgWeights = mockOrderService.calculatePackageWeights(
    testWeight,
    testL,
    testW,
    testH,
    5000
  );

  const calculatedPrice = mockOrderService.calculatePrice(
    activeType,
    pkgWeights.chargeableWeightKg,
    testIsInterZone,
    testPayment,
    rateCards
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dynamic Rate Cards & Pricing Matrix"
        subtitle="Manage volumetric divisors, base weight slabs, intra-zone vs inter-zone rates, and COD surcharges"
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Rate Cards', active: true },
        ]}
      />

      {/* Tier Switcher Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 w-fit">
        <button
          onClick={() => setActiveType('B2C')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeType === 'B2C'
              ? 'bg-white text-indigo-600 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          B2C Standard Retail
        </button>
        <button
          onClick={() => setActiveType('B2B')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeType === 'B2B'
              ? 'bg-white text-indigo-600 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          B2B Express Commercial
        </button>
      </div>

      {activeCard && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Cols: Rate Matrix Fields */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {activeCard.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{activeCard.description}</p>
              </div>
              <span className="text-xs text-emerald-700 font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200">Live Matrix Active</span>
            </div>

            <div className="space-y-4">
              {/* Surcharges & Taxes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Base Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={activeCard.baseWeightKg}
                    onChange={(e) =>
                      handleUpdateCardField('baseWeightKg', parseFloat(e.target.value) || 1)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    COD Surcharge Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={activeCard.codSurchargeRate}
                    onChange={(e) =>
                      handleUpdateCardField('codSurchargeRate', parseFloat(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GST Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    value={activeCard.gstPercentage}
                    onChange={(e) =>
                      handleUpdateCardField('gstPercentage', parseFloat(e.target.value) || 18)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Weight Slabs Table */}
              <div className="pt-2">
                <div className="text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Weight Slabs & Pricing Matrix
                </div>
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Weight Range</th>
                        <th className="py-2.5 px-3">Intra-Zone (₹)</th>
                        <th className="py-2.5 px-3">Inter-Zone (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {activeCard.slabs.map((slab, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-2 px-3 text-slate-800 font-bold">{slab.slab}</td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              value={slab.intraZoneRate}
                              onChange={(e) =>
                                handleUpdateSlabRate(idx, 'intraZoneRate', parseFloat(e.target.value) || 0)
                              }
                              className="w-20 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-emerald-700 font-bold focus:outline-none focus:border-indigo-500"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              value={slab.interZoneRate}
                              onChange={(e) =>
                                handleUpdateSlabRate(idx, 'interZoneRate', parseFloat(e.target.value) || 0)
                              }
                              className="w-20 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-indigo-700 font-bold focus:outline-none focus:border-indigo-500"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Live Sandbox Calculator */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-indigo-600">
              <Calculator className="w-5 h-5" />
              <h3 className="text-base font-bold text-slate-900">Live Rate Simulator Sandbox</h3>
            </div>
            <p className="text-xs text-slate-500">
              Test quote calculation instantaneously against the active rate card.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Dead Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={testWeight}
                  onChange={(e) => setTestWeight(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Dimensions L × W × H (cm)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    value={testL}
                    onChange={(e) => setTestL(parseFloat(e.target.value) || 0)}
                    placeholder="L"
                    className="px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono text-center focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  <input
                    type="number"
                    value={testW}
                    onChange={(e) => setTestW(parseFloat(e.target.value) || 0)}
                    placeholder="W"
                    className="px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono text-center focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  <input
                    type="number"
                    value={testH}
                    onChange={(e) => setTestH(parseFloat(e.target.value) || 0)}
                    placeholder="H"
                    className="px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono text-center focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTestIsInterZone(false)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    !testIsInterZone ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  Intra-Zone
                </button>
                <button
                  type="button"
                  onClick={() => setTestIsInterZone(true)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    testIsInterZone ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  Inter-Zone
                </button>
              </div>

              {/* Calculated Outputs */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 mt-4 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Volumetric Weight:</span>
                  <span className="font-mono text-slate-900 font-bold">{pkgWeights.volumetricWeightKg} kg</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Chargeable Weight:</span>
                  <span className="font-mono font-bold text-amber-700">{pkgWeights.chargeableWeightKg} kg</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Base Shipping Fee:</span>
                  <span className="font-mono text-slate-900 font-bold">₹{calculatedPrice.baseCharge}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>COD Surcharge:</span>
                  <span className="font-mono text-slate-900 font-bold">₹{calculatedPrice.codSurcharge}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({activeCard.gstPercentage}%):</span>
                  <span className="font-mono text-slate-900 font-bold">₹{calculatedPrice.tax}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-sm text-slate-900">
                  <span>Simulated Total:</span>
                  <span className="font-mono font-black text-indigo-600">₹{calculatedPrice.totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
