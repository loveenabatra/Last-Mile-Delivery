import React from 'react';
import { PackageDimensions, PricingBreakdown as PricingType, OrderType, PaymentType } from '../../types';
import { Receipt } from 'lucide-react';

interface PricingBreakdownProps {
  pkg?: PackageDimensions;
  pricing: PricingType;
  orderType?: OrderType;
  paymentType?: PaymentType;
  showVolumetricInfo?: boolean;
}

export const PricingBreakdown: React.FC<PricingBreakdownProps> = ({
  pkg,
  pricing,
  orderType,
  paymentType,
  showVolumetricInfo = true,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs text-slate-800">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Receipt className="w-4 h-4 text-indigo-600" />
          <h4 className="text-sm font-bold text-slate-900">Pricing & Slab Calculation</h4>
        </div>
        {orderType && (
          <span className="px-2 py-0.5 text-xs font-bold rounded-md bg-slate-100 text-slate-700 border border-slate-200">
            {orderType} Tier
          </span>
        )}
      </div>

      {/* Package Specs Comparison */}
      {pkg && showVolumetricInfo && (
        <div className="grid grid-cols-3 gap-2 my-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">Dead Weight</div>
            <div className="text-xs font-bold text-slate-900 font-mono mt-0.5">{pkg.actualWeightKg ?? 1.2} kg</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">Volumetric</div>
            <div className="text-xs font-bold text-indigo-600 font-mono mt-0.5">{pkg.volumetricWeightKg ?? 1.0} kg</div>
          </div>
          <div className="bg-indigo-50 rounded-lg p-1 border border-indigo-100">
            <div className="text-[10px] text-indigo-700 font-bold uppercase">Chargeable</div>
            <div className="text-xs font-bold text-indigo-700 font-mono">{pkg.chargeableWeightKg ?? 1.2} kg</div>
          </div>
        </div>
      )}

      {/* Pricing Line Items */}
      <div className="space-y-2 text-xs pt-1">
        <div className="flex justify-between text-slate-700">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span>Base Delivery Rate</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
              {pricing.zoneType === 'INTRA_ZONE' ? 'Intra-Zone' : 'Inter-Zone'}
            </span>
          </span>
          <span className="font-mono text-slate-900 font-bold">₹{pricing.baseCharge}</span>
        </div>

        {pricing.codSurcharge > 0 && (
          <div className="flex justify-between text-slate-700">
            <span className="text-slate-600">COD Handling Fee</span>
            <span className="font-mono text-amber-700 font-bold">+ ₹{pricing.codSurcharge}</span>
          </div>
        )}

        <div className="flex justify-between text-slate-500">
          <span>Subtotal</span>
          <span className="font-mono text-slate-700 font-semibold">₹{pricing.subtotal}</span>
        </div>

        <div className="flex justify-between text-slate-500">
          <span>GST Tax (18%)</span>
          <span className="font-mono text-slate-700 font-semibold">₹{pricing.tax}</span>
        </div>

        {/* Total Highlight */}
        <div className="pt-3 mt-3 border-t border-slate-100 flex items-baseline justify-between">
          <div>
            <div className="text-xs font-bold text-slate-900">Total Payable</div>
            {paymentType && (
              <div className="text-[11px] text-slate-500">
                Mode: <span className="font-bold text-slate-700">{paymentType}</span>
              </div>
            )}
          </div>
          <div className="text-xl font-black text-indigo-600 font-mono tracking-tight">
            ₹{pricing.totalAmount}
          </div>
        </div>
      </div>
    </div>
  );
};
