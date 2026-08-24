# System Design: Last-Mile Delivery Platform

**Project:** Last-Mile Delivery Tracker  
**Scope:** Core Logistics Engine Architecture  
**Target Length:** $\le 800$ words  

---

## 1. Executive Architecture Overview

Last-Mile Delivery Tracker is an event-driven logistics execution platform designed for high-density metropolitan courier operations. Built on a TypeScript/Node.js REST backend, MongoDB document persistence (with dual-mode in-memory fallback), and a React 19 client, the architecture resolves four foundational logistics challenges: **volumetric billing**, **topological zone classification**, **proximity-aware fleet dispatch**, and **lossless multi-attempt failure handling**.

```
[ Customer Booking ] ──► [ Zone Resolver ] ──► [ Volumetric Pricing Engine ]
                                                         │
[ Secure Handshake ] ◄── [ Proximity Dispatcher ] ◄──────┘
        │
        ├── Delivered (4-Digit OTP)
        └── Failed ──► [ Multi-Attempt Rescheduler ] ──► [ Re-Dispatch ]
```

---

## 2. Dynamic Rate Calculation Engine

### Problem & Invariant
Parcels of equal physical weight incur vastly different vehicle cargo utilization costs. The engine prevents undercharging for bulky lightweight cargo while ensuring historical rate immutability.

### Mathematical Formulation
1. **Volumetric Weight ($W_v$):**
   $$W_v = \frac{\text{Length (cm)} \times \text{Breadth (cm)} \times \text{Height (cm)}}{5000}$$
2. **Chargeable Weight ($W_c$):**
   $$W_c = \max\left(W_{\text{actual}},\; W_v\right)$$

### Algorithmic Evaluation
1. **Tariff Card Resolution:** Fetches the active `RateCard` by account tier (`B2C` retail or `B2B` commercial).
2. **Slab & Route Lookup:** Locates the discrete weight slab matching $W_c$ ($0-1\text{kg}, 1-2\text{kg}, 2-5\text{kg}, 5-10\text{kg}, >10\text{kg}$) and extracts the base tariff for the transit type (`INTRA_ZONE` vs. `INTER_ZONE`).
3. **Surcharge & Taxation:**
   $$\text{Subtotal} = \text{Base Rate} + \text{COD Surcharge}\;(\text{₹30 for B2C / ₹50 for B2B if COD})$$
   $$\text{Total Price} = \text{Subtotal} + \text{round}(\text{Subtotal} \times 0.18)\;(\text{GST})$$
4. **Immutable Snapshotting:** The resulting pricing breakdown is persisted directly into `order.pricing`. Subsequent modifications to rate cards do not retroactively mutate closed or historical order invoices.

---

## 3. Deterministic Zone Detection Approach

### Topological Mapping Hierarchy
Instead of expensive geocoding lookups on static corridors, the system implements a deterministic, index-backed spatial hierarchy:

$$\text{Address / Street} \;\longrightarrow\; \text{Area (Neighborhood + Pincode)} \;\longrightarrow\; \text{Logistics Zone (Hub)}$$

```
Origin: "T. Nagar (600017)" ────────► Zone A (Central Metro)
                                             │
                                   Is Pickup == Drop Zone?
                                   ├── Yes ──► INTRA_ZONE (Lower Tariff)
                                   └── No  ──► INTER_ZONE (Cross-Corridor)
                                             │
Destination: "Velachery (600042)" ──► Zone B (South Corridor)
```

### Routing Logic & Extensibility
- **Lookup Cost:** $\mathcal{O}(1)$ indexed query against the `Area` and `Zone` models.
- **Classification:** If $\text{Zone}_{\text{pickup}} = \text{Zone}_{\text{drop}}$, route is classified as `INTRA_ZONE`; otherwise `INTER_ZONE`.
- **Extensibility:** The schema encapsulates boundary coordinates (`pickupCoords`, `dropCoords`), allowing polygon geo-fencing (e.g., GeoJSON / Turf.js) to be introduced without modifying the upstream pricing contracts.

---

## 4. Proximity-Aware Fleet Auto-Assignment

### Dispatching Heuristic
The dispatch engine scores all active delivery agents to optimize delivery speed, vehicle cargo suitability, and driver workload distribution.

$$\text{Match Score} = 50 + \Delta_{\text{Zone}} + \Delta_{\text{Status}} + \Delta_{\text{Workload}} + \Delta_{\text{Vehicle}} + (5 \times \text{Driver Rating})$$

| Factor | Condition | Score Weight |
| :--- | :--- | :--- |
| **Zone Locality** ($\Delta_{\text{Zone}}$) | Agent stationed in same Pickup Zone | $+35\text{ pts}$ (Diff zone: $-15\text{ pts}$) |
| **Duty Status** ($\Delta_{\text{Status}}$) | `status === 'ONLINE'` vs `'BUSY'` | $+20\text{ pts}$ (Busy: $-10\text{ pts}$) |
| **Queue Workload** ($\Delta_{\text{Workload}}$) | $\le 2\text{ active tasks}$ vs $\ge 4\text{ tasks}$ | $+15\text{ pts}$ (Overloaded: $-20\text{ pts}$) |
| **Cargo Capacity** ($\Delta_{\text{Vehicle}}$) | $W_c > 4\text{kg} \;\land\; \text{Vehicle} == \text{VAN}$ | $+20\text{ pts}$ |
| **Quality Bonus** | Continuous driver rating $[1.0, 5.0]$ | $+(5 \times \text{Rating})\text{ pts}$ |

### Execution & Fallback
The engine ranks available agents descending by score. If no `ONLINE` agent exists in the origin zone, it expands to adjacent active zones before queuing the order in `ORDER_CREATED` state. On assignment, an immutable system event is appended to the order timeline.

---

## 5. Failed Delivery & Multi-Attempt Lifecycle

```
[ OUT_FOR_DELIVERY ]
         │
    Attempt Fails (Customer Unreachable / Door Locked)
         ▼
    [ FAILED ] ──► Increments attemptCount (1, 2, 3) & Records Failure Reason
         │
    Automated Notification Sent (SMS / Email)
         ▼
    [ Customer Reschedule Portal ] ──► Selects New Date & Slot (Morning / Evening)
         ▼
    [ RESCHEDULED ] ──► Re-queued into Dispatch Engine
         ▼
    [ ASSIGNED ] ──► Out for Delivery Attempt (N + 1)
         ▼
    [ DELIVERED ] ◄── Verified via 4-Digit Doorstep OTP Handshake
```

### Critical Design Principles
1. **Append-Only Timeline:** Failure states never overwrite previous milestones. Every failure and reschedule appends a new `TrackingEvent` to `order.timeline` with actor metadata and timestamps.
2. **Attempt Tracking:** `attemptCount` increments monotonically. This provides telemetry to calculate **First-Attempt Delivery Rate (FADR)** and trigger automated Return-to-Origin (RTO) when max attempts (e.g. 3) are reached.
3. **Fraud-Proof Handshake:** Delivery completion requires cryptographic validation of the customer's 4-digit `deliveryOtp`, eliminating erroneous status updates by field drivers.
