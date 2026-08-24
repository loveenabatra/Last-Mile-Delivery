import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Box,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Scale,
  Info,
  Building,
  User,
  Receipt,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { PricingBreakdown } from '../../components/common/PricingBreakdown';
import { mockOrderService } from '../../services/orderService';
import { mockZoneService } from '../../services/zoneService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Area, OrderType, PaymentType } from '../../types';

interface CustomerCreateOrderProps {
  onNavigate: (route: string) => void;
}

export const CustomerCreateOrder: React.FC<CustomerCreateOrderProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [step, setStep] = useState<number>(1);
  const [areas, setAreas] = useState<Area[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Form State
  const [pickupContact, setPickupContact] = useState(user?.name || 'Aarav Mehta');
  const [pickupPhone, setPickupPhone] = useState(user?.phone || '+91 98401 23456');
  const [pickupStreet, setPickupStreet] = useState('Flat 4B, Emerald Heights, T. Nagar');
  const [pickupArea, setPickupArea] = useState('T. Nagar');
  const [pickupPincode, setPickupPincode] = useState('600017');

  const [dropContact, setDropContact] = useState('Ananya Iyer');
  const [dropPhone, setDropPhone] = useState('+91 98402 34567');
  const [dropStreet, setDropStreet] = useState('Plot 88, 3rd Seaward Road, Valmiki Nagar, Thiruvanmiyur');
  const [dropArea, setDropArea] = useState('Thiruvanmiyur');
  const [dropPincode, setDropPincode] = useState('600041');

  // Package State
  const [lengthCm, setLengthCm] = useState<number>(30);
  const [widthCm, setWidthCm] = useState<number>(20);
  const [heightCm, setHeightCm] = useState<number>(15);
  const [actualWeightKg, setActualWeightKg] = useState<number>(1.8);

  // Preferences
  const [orderType, setOrderType] = useState<OrderType>('B2C');
  const [paymentType, setPaymentType] = useState<PaymentType>('PREPAID');

  useEffect(() => {
    mockZoneService.getAllAreas().then(setAreas);
  }, []);

  // Update pincode when area changes
  const handlePickupAreaChange = (areaName: string) => {
    setPickupArea(areaName);
    const found = areas.find((a) => a.name === areaName);
    if (found) setPickupPincode(found.pincode);
  };

  const handleDropAreaChange = (areaName: string) => {
    setDropArea(areaName);
    const found = areas.find((a) => a.name === areaName);
    if (found) setDropPincode(found.pincode);
  };

  // Calculations
  const calculatedPkg = mockOrderService.calculatePackageWeights(
    Number(actualWeightKg) || 0.1,
    Number(lengthCm) || 1,
    Number(widthCm) || 1,
    Number(heightCm) || 1
  );

  const zoneInfo = mockOrderService.detectZones(pickupArea, dropArea);
  const calculatedPrice = mockOrderService.calculatePrice(
    orderType,
    calculatedPkg.chargeableWeightKg,
    zoneInfo.isInterZone,
    paymentType
  );

  const handleNextStep = () => {
    if (step === 1) {
      if (!pickupStreet || !pickupArea || !dropStreet || !dropArea) {
        error('Incomplete Address', 'Please fill in pickup and delivery street addresses.');
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handlePrevStep = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleCreateOrder = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      const created = await mockOrderService.createOrder({
        senderName: pickupContact.trim() || user.name || 'Aarav Mehta',
        senderPhone: pickupPhone.trim() || user.phone || '+91 98765 43210',
        pickupAddress: pickupStreet.trim() || 'Flat 4B, Emerald Heights',
        pickupArea,
        pickupPincode,
        recipientName: dropContact.trim() || 'Ananya Iyer',
        recipientPhone: dropPhone.trim() || '+91 98402 34567',
        dropAddress: dropStreet.trim() || 'Plot 88, 3rd Seaward Road',
        dropArea,
        dropPincode,
        lengthCm: Number(lengthCm),
        breadthCm: Number(widthCm),
        heightCm: Number(heightCm),
        actualWeightKg: Number(actualWeightKg),
        orderType,
        paymentType,
      });

      success('Order Placed Successfully!', `Shipment ${created.orderNumber} created and assigned.`);
      onNavigate(`/customer/orders/${created.id}`);
    } catch {
      error('Order Failed', 'Could not create order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, label: 'Addresses', icon: MapPin },
    { num: 2, label: 'Dimensions & Weight', icon: Box },
    { num: 3, label: 'Preferences', icon: CreditCard },
    { num: 4, label: 'Review & Pay', icon: Receipt },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Book Doorstep Delivery"
        subtitle="4-step volumetric logistics calculator and fast automated dispatch"
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/customer/dashboard') },
          { label: 'Create Delivery', active: true },
        ]}
      />

      {/* Step Navigation Indicator */}
      <div className="grid grid-cols-4 gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        {stepsList.map((s) => {
          const isActive = step === s.num;
          const isDone = step > s.num;

          return (
            <button
              key={s.num}
              onClick={() => s.num < step && setStep(s.num)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isDone
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  : 'text-slate-400 cursor-not-allowed'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  isDone ? 'bg-green-600 text-white' : isActive ? 'bg-indigo-800 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.num}
              </div>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Step Form Canvas */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <AnimatePresence mode="wait">
          {/* STEP 1: ADDRESSES */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900">1. Pickup & Delivery Addresses</h3>
                  <p className="text-xs text-slate-500">Select city service areas to auto-detect zone pricing</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {zoneInfo.zoneType === 'INTRA_ZONE' ? 'Intra-Zone Route' : 'Inter-Zone Route'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pickup Address Card */}
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-700">
                    <MapPin className="w-4 h-4" />
                    <span>Pickup Location</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Sender Name</label>
                    <input
                      type="text"
                      value={pickupContact}
                      onChange={(e) => setPickupContact(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Sender Phone</label>
                    <input
                      type="tel"
                      value={pickupPhone}
                      onChange={(e) => setPickupPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Street Address</label>
                    <input
                      type="text"
                      value={pickupStreet}
                      onChange={(e) => setPickupStreet(e.target.value)}
                      placeholder="Building, Flat, Street"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Service Area</label>
                      <select
                        value={pickupArea}
                        onChange={(e) => handlePickupAreaChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-medium"
                      >
                        {areas.map((a) => (
                          <option key={a.id} value={a.name}>
                            {a.name} ({a.pincode})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                      <input
                        type="text"
                        value={pickupPincode}
                        onChange={(e) => setPickupPincode(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Drop Address Card */}
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
                    <MapPin className="w-4 h-4" />
                    <span>Drop Destination</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Name</label>
                    <input
                      type="text"
                      value={dropContact}
                      onChange={(e) => setDropContact(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Phone</label>
                    <input
                      type="tel"
                      value={dropPhone}
                      onChange={(e) => setDropPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Street Address</label>
                    <input
                      type="text"
                      value={dropStreet}
                      onChange={(e) => setDropStreet(e.target.value)}
                      placeholder="Building, Flat, Street"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Service Area</label>
                      <select
                        value={dropArea}
                        onChange={(e) => handleDropAreaChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-medium"
                      >
                        {areas.map((a) => (
                          <option key={a.id} value={a.name}>
                            {a.name} ({a.pincode})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                      <input
                        type="text"
                        value={dropPincode}
                        onChange={(e) => setDropPincode(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: PACKAGE DIMENSIONS */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900">2. Package Dimensions & Volumetric Engine</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Calculated using standard courier volumetric divisor formula: <span className="font-mono text-indigo-600 font-bold">(L × W × H) / 5000</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Length (cm)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={lengthCm}
                      onChange={(e) => setLengthCm(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Width (cm)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={widthCm}
                      onChange={(e) => setWidthCm(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Actual Scale Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={actualWeightKg}
                      onChange={(e) => setActualWeightKg(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Calculation Summary Card */}
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-4">
                      <Scale className="w-4 h-4" />
                      <span>Volumetric Calculation Result</span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-slate-200 text-xs">
                        <span className="text-slate-500">Total Volume:</span>
                        <span className="font-mono text-slate-900 font-bold">
                          {(lengthCm * widthCm * heightCm).toLocaleString()} cm³
                        </span>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-slate-200 text-xs">
                        <span className="text-slate-500">Volumetric Weight:</span>
                        <span className="font-mono text-indigo-600 font-bold">
                          {calculatedPkg.volumetricWeightKg} kg
                        </span>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-slate-200 text-xs">
                        <span className="text-slate-500">Actual Physical Weight:</span>
                        <span className="font-mono text-slate-800 font-bold">
                          {actualWeightKg} kg
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between mt-4">
                        <div>
                          <div className="text-[11px] font-bold text-indigo-900 uppercase">
                            Chargeable Bill Weight
                          </div>
                          <div className="text-[10px] text-indigo-600 font-medium">
                            Higher of Actual vs Volumetric
                          </div>
                        </div>
                        <div className="text-2xl font-black text-indigo-600 font-mono">
                          {calculatedPkg.chargeableWeightKg} kg
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 text-[11px] text-slate-500 flex items-start gap-2">
                    <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      Bulky lightweight packages are billed by volume to ensure fair cargo space utilization.
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: PREFERENCES */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="pb-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">3. Delivery & Payment Preferences</h3>
                <p className="text-xs text-slate-500">Select service tier and collection mode</p>
              </div>

              {/* Order Type Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-3">Service Tier</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setOrderType('B2C')}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      orderType === 'B2C'
                        ? 'bg-indigo-50/60 border-indigo-600 ring-2 ring-indigo-600/20'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-sm font-bold text-slate-900">B2C Retail Delivery</h4>
                      </div>
                      {orderType === 'B2C' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                      Standard doorstep parcel delivery for individual recipients. Next-day guarantee with live GPS link.
                    </p>
                  </div>

                  <div
                    onClick={() => setOrderType('B2B')}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      orderType === 'B2B'
                        ? 'bg-indigo-50/60 border-indigo-600 ring-2 ring-indigo-600/20'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-sm font-bold text-slate-900">B2B Commercial Express</h4>
                      </div>
                      {orderType === 'B2B' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                      Commercial business-to-business shipment with priority slotting, GST invoice, and electronic POD.
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Type Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-3">Payment Method</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setPaymentType('PREPAID')}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      paymentType === 'PREPAID'
                        ? 'bg-indigo-50/60 border-indigo-600 ring-2 ring-indigo-600/20'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-sm font-bold text-slate-900">Prepaid (UPI / Card)</h4>
                      </div>
                      {paymentType === 'PREPAID' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Zero surcharge. Contactless verification at delivery.
                    </p>
                  </div>

                  <div
                    onClick={() => setPaymentType('COD')}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      paymentType === 'COD'
                        ? 'bg-amber-50/60 border-amber-600 ring-2 ring-amber-600/20'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-amber-700" />
                        <h4 className="text-sm font-bold text-slate-900">Cash on Delivery (COD)</h4>
                      </div>
                      {paymentType === 'COD' && <CheckCircle2 className="w-4 h-4 text-amber-700" />}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Courier collects ₹{calculatedPrice.totalAmount} at doorstep (+₹30 collection surcharge).
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: REVIEW & PRICING */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="pb-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">4. Final Review & Price Confirmation</h3>
                <p className="text-xs text-slate-500">Confirm order details before generating live dispatch</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Delivery Summary */}
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-3">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Routing Details</div>
                    <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-emerald-100">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 shrink-0 ring-4 ring-emerald-100" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold uppercase text-emerald-800 tracking-wider">Pickup Sender (Origin)</div>
                        <div className="font-bold text-slate-900">{pickupContact} <span className="font-normal text-slate-500 font-mono text-[11px]">({pickupPhone})</span></div>
                        <p className="text-slate-600 mt-0.5">{pickupStreet}, {pickupArea} • PIN: <span className="font-mono">{pickupPincode}</span></p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-indigo-100">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 mt-1 shrink-0 ring-4 ring-indigo-100" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold uppercase text-indigo-800 tracking-wider">Delivery Recipient (Destination)</div>
                        <div className="font-bold text-slate-900">{dropContact} <span className="font-normal text-slate-500 font-mono text-[11px]">({dropPhone})</span></div>
                        <p className="text-slate-600 mt-0.5">{dropStreet}, {dropArea} • PIN: <span className="font-mono">{dropPincode}</span></p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <div className="text-[11px] font-bold text-slate-400 uppercase">Specs & Tier</div>
                    <div className="flex justify-between text-slate-600">
                      <span>Dimensions:</span>
                      <span className="font-mono text-slate-900 font-bold">{lengthCm} × {widthCm} × {heightCm} cm</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Chargeable Weight:</span>
                      <span className="font-mono text-indigo-600 font-bold">{calculatedPkg.chargeableWeightKg} kg</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Tier & Payment:</span>
                      <span className="font-bold text-slate-900">{orderType} • {paymentType}</span>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown Component */}
                <div>
                  <PricingBreakdown
                    pkg={calculatedPkg}
                    pricing={calculatedPrice}
                    orderType={orderType}
                    paymentType={paymentType}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wizard Controls */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={handlePrevStep}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={handleNextStep}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <span>Continue to Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCreateOrder}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Placing Shipment...' : `Confirm & Pay ₹${calculatedPrice.totalAmount}`}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
