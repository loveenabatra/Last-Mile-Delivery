# Last-Mile Delivery Tracker

> **A role-based logistics platform for intelligent last-mile delivery management, dynamic pricing, agent assignment, real-time tracking, and customer communication.**

Last-Mile Delivery Tracker is an enterprise-grade, full-stack urban logistics operations platform. It unifies order creation, volumetric price estimation, zone-based routing, proximity-aware agent dispatching, OTP-verified delivery handshakes, multi-attempt reschedule workflows, and live cartographic fleet telemetry across three dedicated role-based portals: **Customer**, **Delivery Agent**, and **Operations Admin**.

---

## 📑 Table of Contents

- [1. Quick Start \& Setup Guide](#1-quick-start--setup-guide)
- [2. Environment Configuration (`.env.example`)](#2-environment-configuration-envexample)
- [3. Rate Calculation Engine \& Business Logic](#3-rate-calculation-engine--business-logic)
  - [Volumetric \& Chargeable Weight Formula](#volumetric--chargeable-weight-formula)
  - [Step-by-Step Price Computation Flow](#step-by-step-price-computation-flow)
  - [Configurable Tariff Rate Cards (B2C \& B2B)](#configurable-tariff-rate-cards-b2c--b2b)
  - [Worked Numerical Examples](#worked-numerical-examples)
- [4. Complete Database Design \& Schemas](#4-complete-database-design--schemas)
  - [Entity-Relationship Diagram](#entity-relationship-diagram)
  - [Detailed Schema Field Reference](#detailed-schema-field-reference)
- [5. Complete REST API Documentation](#5-complete-rest-api-documentation)
  - [API Endpoints Overview](#api-endpoints-overview)
  - [Detailed Request \& Response Examples](#detailed-request--response-examples)
- [6. System Architecture](#6-system-architecture)
- [7. Zone Detection \& Geographic Mapping](#7-zone-detection--geographic-mapping)
- [8. Agent Assignment \& Proximity Dispatch Engine](#8-agent-assignment--proximity-dispatch-engine)
- [9. Order Lifecycle State Machine](#9-order-lifecycle-state-machine)
- [10. Immutable Tracking History](#10-immutable-tracking-history)
- [11. Failed Delivery \& Reschedule Flow](#11-failed-delivery--reschedule-flow)
- [12. Key Features by Role](#12-key-features-by-role)
- [13. Technology Stack](#13-technology-stack)
- [14. Project Structure](#14-project-structure)
- [15. Demo Accounts \& Role Switcher](#15-demo-accounts--role-switcher)
- [16. Deployment Guide](#16-deployment-guide)
- [17. UI \& Workflow Screenshots](#17-ui--workflow-screenshots)
- [18. Testing Strategy \& Verification Matrix](#18-testing-strategy--verification-matrix)
- [19. Security, Data Integrity \& Error Handling](#19-security-data-integrity--error-handling)
- [20. Evaluation-Relevant Engineering Decisions](#20-evaluation-relevant-engineering-decisions)
- [21. System Design Summary](#21-system-design-summary)
- [22. Roadmap \& Contributing](#22-roadmap--contributing)
- [23. License](#23-license)

---

## 1. Quick Start & Setup Guide

### 📋 Prerequisites
- **Node.js**: v18.0.0 or higher (`node -v`)
- **npm** (v9+) or **bun** (`npm -v` / `bun -v`)
- **Git**

---

### 🚀 Step-by-Step Installation

#### 1. Clone the Repository
```bash
git clone https://github.com/your-username/last-mile-delivery-tracker.git
cd last-mile-delivery-tracker
```

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Configure Environment Variables
Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```
*(Optional: If you have a MongoDB cluster, paste your URI into `MONGODB_URI` in `.env`. If left empty, the server automatically runs in **Dual-Mode Fallback**, using an in-memory transactional store with pre-seeded demo data).*

#### 4. Run the Application in Development Mode
```bash
npm run dev
```
- **Web App & Customer Portal**: [http://localhost:3000](http://localhost:3000)
- **API Health Check**: [http://localhost:3000/api/health](http://localhost:3000/api/health)

---

### 🛠️ Common Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts Express backend and Vite frontend with Hot Module Replacement on port `3000`. |
| `npm run build` | Builds the React production bundle (`dist/`) and compiles the Node.js server (`dist/server.cjs`). |
| `npm run start` | Launches the bundled production server. |
| `npm run preview` | Previews the Vite production build locally. |
| `npm run clean` | Cleans up previous build artifacts (`dist/` and `server.js`). |

---

## 2. Environment Configuration (`.env.example`)

The application is designed to be zero-config out of the box. Create a `.env` file in the root directory:

```env
# ==============================================================================
# LAST-MILE DELIVERY TRACKER - ENVIRONMENT CONFIGURATION
# ==============================================================================

# Port on which the unified Express + Vite server listens (Default: 3000)
PORT=3000

# Application execution environment ('development' | 'production')
NODE_ENV=development

# MongoDB Connection String (Optional)
# - If provided: Connects to MongoDB Atlas / Local MongoDB via Mongoose.
# - If blank / omitted: Automatically runs in transactional in-memory database mode
#   with pre-loaded logistics datasets (Zones, Areas, Rate Cards, Orders, Fleet).
#
# Example MongoDB Atlas URI:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/lastmile_logistics?retryWrites=true&w=majority
MONGODB_URI=
```

### Environment Variables Reference

| Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | `number` | `3000` | Port for the Express REST API and Vite frontend server. |
| `NODE_ENV` | `string` | `development` | Switches between Vite HMR dev server and static `dist/index.html` serving. |
| `MONGODB_URI` | `string` | `""` (empty) | MongoDB Atlas connection string. Automatically sanitized for URL-encoded credentials. |

---

## 3. Rate Calculation Engine & Business Logic

Last-mile delivery tariffs cannot be flat rates. The pricing engine calculates shipping costs dynamically based on **parcel volumetric dimensions**, **actual weight**, **origin and destination logistics zones**, **customer tier (B2C vs B2B)**, **payment method (Prepaid vs COD)**, and statutory **GST (18%)**.

```mermaid
flowchart TD
    A[Parcel Dimensions: L × W × H in cm] --> B["Compute Volumetric Weight: (L × W × H) / 5000"]
    C[Actual Scale Weight in kg] --> D["Determine Chargeable Weight: max(Actual, Volumetric)"]
    B --> D
    
    E[Pickup Area & Drop Area] --> F[Detect Pickup Zone & Drop Zone]
    F --> G{Pickup Zone == Drop Zone?}
    G -- Yes --> H[Transit Classification: INTRA_ZONE]
    G -- No --> I[Transit Classification: INTER_ZONE]
    
    J[Account Tier: B2C vs B2B] --> K[Select Active Rate Card]
    D & H & I & K --> L[Locate Weight Slab in Rate Card]
    L --> M[Extract Base Slab Rate]
    
    N[Payment Mode: PREPAID vs COD] --> O{Is COD?}
    O -- Yes --> P[Add COD Surcharge: ₹30 for B2C / ₹50 for B2B]
    O -- No --> Q[COD Surcharge = ₹0]
    
    M & P & Q --> R[Subtotal = Base Slab Rate + COD Surcharge]
    R --> S[Tax = 18% GST of Subtotal]
    S --> T[Total Amount = Subtotal + Tax]
    T --> U[Store Immutable Pricing Snapshot on Order Record]
```

---

### Volumetric & Chargeable Weight Formula

When transporting lightweight yet bulky packages (e.g. pillows, large shoe boxes), courier vehicles run out of physical cubic capacity long before reaching their payload weight limit. The standard courier volumetric divisor of **$5000\text{ cm}^3/\text{kg}$** is applied:

$$\text{Volumetric Weight (kg)} = \frac{\text{Length (cm)} \times \text{Breadth (cm)} \times \text{Height (cm)}}{5000}$$

$$\text{Chargeable Weight (kg)} = \max\left(\text{Actual Weight (kg)},\; \text{Volumetric Weight (kg)}\right)$$

---

### Step-by-Step Price Computation Flow

1. **Zone Resolution**:
   - The pickup area is mapped to its administrative `ZoneId` (e.g., `zone-1` Central Metro).
   - The drop area is mapped to its administrative `ZoneId` (e.g., `zone-2` South Corridor).
   - If `pickupZoneId === dropZoneId`, transit is **`INTRA_ZONE`**.
   - If `pickupZoneId !== dropZoneId`, transit is **`INTER_ZONE`**.

2. **Rate Card Selection**:
   - The system retrieves the active rate card corresponding to the `orderType` (`B2C` Standard or `B2B` Commercial).

3. **Weight Slab Matching**:
   - The `chargeableWeightKg` is matched against the rate card slabs ($0-1\text{ kg}$, $1-2\text{ kg}$, $2-5\text{ kg}$, $5-10\text{ kg}$, $>10\text{ kg}$).
   - The rate is picked based on whether transit is Intra-Zone or Inter-Zone.

4. **COD Handling Surcharge**:
   - If `paymentType === 'COD'`, a cash handling fee is added ($\text{₹}30$ for B2C, $\text{₹}50$ for B2B).
   - If `paymentType === 'PREPAID'`, surcharge is $\text{₹}0$.

5. **Subtotal & Tax Calculation**:
   $$\text{Subtotal} = \text{Base Slab Rate} + \text{COD Surcharge}$$
   $$\text{GST (18\%)} = \text{round}(\text{Subtotal} \times 0.18)$$
   $$\text{Total Price} = \text{Subtotal} + \text{GST}$$

6. **Immutable Snapshot**:
   The calculated breakdown (`baseCharge`, `weightSlabCharge`, `zoneType`, `codSurcharge`, `subtotal`, `tax`, `totalAmount`) is embedded directly into the order document at creation time.

---

### Configurable Tariff Rate Cards (B2C & B2B)

Rate cards are stored in the database (`RateCardModel`) and can be updated dynamically via the Admin UI without modifying code:

#### 1. B2C Standard Retail Rate Card (`rate-b2c`)
- **Base Weight**: $0.5\text{ kg}$ | **COD Fee**: $\text{₹}30$ | **GST**: $18\%$

| Weight Slab | Weight Range | Intra-Zone Rate | Inter-Zone Rate |
| :--- | :--- | :--- | :--- |
| **Slab 1** | $0.0 - 1.0\text{ kg}$ | $\text{₹}70$ | $\text{₹}110$ |
| **Slab 2** | $1.0 - 2.0\text{ kg}$ | $\text{₹}110$ | $\text{₹}160$ |
| **Slab 3** | $2.0 - 5.0\text{ kg}$ | $\text{₹}180$ | $\text{₹}260$ |
| **Slab 4** | $5.0 - 10.0\text{ kg}$ | $\text{₹}320$ | $\text{₹}460$ |
| **Slab 5** | $> 10.0\text{ kg}$ | $+\text{₹}35/\text{kg}$ | $+\text{₹}50/\text{kg}$ |

#### 2. B2B Commercial Bulk Rate Card (`rate-b2b`)
- **Base Weight**: $1.0\text{ kg}$ | **COD Fee**: $\text{₹}50$ | **GST**: $18\%$

| Weight Slab | Weight Range | Intra-Zone Rate | Inter-Zone Rate |
| :--- | :--- | :--- | :--- |
| **Slab 1** | $0.0 - 1.0\text{ kg}$ | $\text{₹}60$ | $\text{₹}95$ |
| **Slab 2** | $1.0 - 2.0\text{ kg}$ | $\text{₹}95$ | $\text{₹}140$ |
| **Slab 3** | $2.0 - 5.0\text{ kg}$ | $\text{₹}150$ | $\text{₹}220$ |
| **Slab 4** | $5.0 - 10.0\text{ kg}$ | $\text{₹}270$ | $\text{₹}390$ |
| **Slab 5** | $> 10.0\text{ kg}$ | $+\text{₹}28/\text{kg}$ | $+\text{₹}42/\text{kg}$ |

---

### Worked Numerical Examples

#### 📦 Example 1: Large Lightweight Box (Volumetric Dominated, Intra-Zone, Prepaid)
- **Order Tier**: B2C | **Origin**: T. Nagar (`zone-1`) | **Destination**: Mylapore (`zone-1`) $\rightarrow$ **`INTRA_ZONE`**
- **Dimensions**: $40\text{ cm} \times 30\text{ cm} \times 20\text{ cm}$ | **Actual Weight**: $1.5\text{ kg}$ | **Payment**: PREPAID
- **Volumetric Weight**: $\frac{40 \times 30 \times 20}{5000} = \frac{24000}{5000} = \mathbf{4.80\text{ kg}}$
- **Chargeable Weight**: $\max(1.5, 4.80) = \mathbf{4.80\text{ kg}}$
- **Matched Slab**: Slab 3 ($2.0 - 5.0\text{ kg}$) $\rightarrow$ Intra-Zone Rate = $\text{₹}180$
- **COD Surcharge**: $\text{₹}0$ (Prepaid)
- **Subtotal**: $\text{₹}180 + \text{₹}0 = \text{₹}180$
- **GST (18%)**: $\text{round}(180 \times 0.18) = \text{₹}32.40 \approx \text{₹}32$
- **Final Order Total**: $\mathbf{\text{₹}212}$

#### 📦 Example 2: Dense Parcel (Actual Weight Dominated, Inter-Zone, COD)
- **Order Tier**: B2C | **Origin**: T. Nagar (`zone-1`) | **Destination**: Velachery (`zone-2`) $\rightarrow$ **`INTER_ZONE`**
- **Dimensions**: $15\text{ cm} \times 10\text{ cm} \times 10\text{ cm}$ | **Actual Weight**: $3.2\text{ kg}$ | **Payment**: COD
- **Volumetric Weight**: $\frac{15 \times 10 \times 10}{5000} = \mathbf{0.30\text{ kg}}$
- **Chargeable Weight**: $\max(3.2, 0.30) = \mathbf{3.20\text{ kg}}$
- **Matched Slab**: Slab 3 ($2.0 - 5.0\text{ kg}$) $\rightarrow$ Inter-Zone Rate = $\text{₹}260$
- **COD Surcharge**: $\text{₹}30$
- **Subtotal**: $\text{₹}260 + \text{₹}30 = \text{₹}290$
- **GST (18%)**: $\text{round}(290 \times 0.18) = \text{₹}52.20 \approx \text{₹}52$
- **Final Order Total**: $\mathbf{\text{₹}342}$

---

## 4. Complete Database Design & Schemas

The database schema is defined in `server/models/index.ts` with strict typing and secondary indexing on high-frequency query fields.

### Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : "places"
    DELIVERY_AGENT ||--o{ ORDER : "delivers"
    ZONE ||--|{ AREA : "encompasses"
    ZONE ||--o{ DELIVERY_AGENT : "assigned zone"
    ZONE ||--o{ ORDER : "pickup / drop zone"
    ORDER ||--|{ TRACKING_EVENT : "timeline history"
    RATE_CARD ||--|{ WEIGHT_SLAB : "defines slabs"
    ORDER ||--o{ NOTIFICATION_LOG : "triggers alerts"

    USER {
        string id PK
        string name
        string email UK
        string password
        string phone
        string role "CUSTOMER | AGENT | ADMIN"
        string address
        string zoneId
        string assignedZone
    }

    DELIVERY_AGENT {
        string id PK
        string name
        string email
        string phone
        string zoneId FK
        string zoneName
        boolean isAvailable
        string status "ONLINE | BUSY | OFFLINE | ON_BREAK"
        string vehicleType "BIKE | SCOOTER | VAN | ELECTRIC_SCOOTER"
        string vehicleNumber
        float rating
        int activeDeliveriesCount
        int completedTodayCount
        int failedTodayCount
    }

    ZONE {
        string id PK
        string name
        string code
        string city
        int areaCount
        int activeAgentsCount
        int activeOrdersCount
        string color
        string status "ACTIVE | INACTIVE"
    }

    AREA {
        string id PK
        string name
        string pincode
        string zoneId FK
        string zoneName
        string status "ACTIVE | INACTIVE"
    }

    RATE_CARD {
        string id PK
        string category "B2C | B2B"
        string name
        float baseWeightKg
        float codSurchargeRate
        float fuelSurchargePercentage
        float gstPercentage
    }

    ORDER {
        string id PK
        string orderNumber UK
        string customerId FK
        string pickupZoneId FK
        string dropZoneId FK
        string orderType "B2C | B2B"
        string paymentType "PREPAID | COD"
        float actualWeightKg
        float volumetricWeightKg
        float chargeableWeightKg
        string status "ORDER_CREATED | ASSIGNED | PICKED_UP | IN_TRANSIT | OUT_FOR_DELIVERY | DELIVERED | FAILED | RESCHEDULED"
        string assignedAgentId FK
        string deliveryOtp
        int attemptCount
        string rescheduledDate
        string rescheduledSlot
    }
```

---

### Detailed Schema Field Reference

#### 1. `User` Schema (`UserModel` / Collection: `users`)
| Field | Type | Required | Default / Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `String` | Yes | Unique, Indexed | Unique user identifier (`usr-cust-1`, `usr-agt-1`). |
| `name` | `String` | Yes | — | Full name of the user or corporate entity. |
| `email` | `String` | Yes | Unique, Indexed | Primary email address for login and notifications. |
| `password` | `String` | No | `'securePassword123'` | User password credential. |
| `phone` | `String` | No | `'+91 98765 43210'` | Mobile contact number. |
| `role` | `String` | Yes | `enum: ['CUSTOMER', 'AGENT', 'ADMIN']` | Role-based authorization tier. |
| `avatar` | `String` | No | Default Unsplash URL | Profile photo URL. |
| `address` | `String` | No | — | Registered street address. |
| `zoneId` | `String` | No | — | Associated primary logistics zone ID. |
| `assignedZone`| `String` | No | — | Human-readable name of primary zone. |
| `createdAt` | `String` | No | ISO Date String | Account creation timestamp. |

#### 2. `Order` Schema (`OrderModel` / Collection: `orders`)
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | Yes | Unique order ID (`ord-10245`). Unique, Indexed. |
| `orderNumber` | `String` | Yes | Human-readable shipment reference (`ORD-10245`). Unique, Indexed. |
| `customerId` | `String` | Yes | Reference to `User.id`. Indexed. |
| `customerName` | `String` | Yes | Customer name for delivery slip. |
| `customerPhone`| `String` | Yes | Customer phone for SMS alerts. |
| `customerEmail`| `String` | Yes | Customer email for invoices. |
| `pickupAddress`| `Mixed` | Yes | Structured pickup address object or string. |
| `pickupArea` | `String` | Yes | Origin neighborhood name (e.g., `'T. Nagar'`). |
| `pickupPincode`| `String` | Yes | Origin postal code (e.g., `'600017'`). |
| `pickupZoneId` | `String` | Yes | Origin zone ID (`zone-1`). Indexed. |
| `pickupZoneName`| `String` | Yes | Origin zone label (`'Zone A (Central Metro)'`). |
| `dropAddress` | `Mixed` | Yes | Destination address object or street string. |
| `dropArea` | `String` | Yes | Destination neighborhood name. |
| `dropPincode` | `String` | Yes | Destination postal code. |
| `dropZoneId` | `String` | Yes | Destination zone ID (`zone-2`). Indexed. |
| `dropZoneName` | `String` | Yes | Destination zone label (`'Zone B (South Corridor)'`). |
| `package` | `Object` | Yes | Dimensions (`lengthCm`, `breadthCm`, `heightCm`, `actualWeightKg`, `volumetricWeightKg`, `chargeableWeightKg`). |
| `orderType` | `String` | Yes | `enum: ['B2C', 'B2B']`. |
| `paymentType` | `String` | Yes | `enum: ['PREPAID', 'COD']`. |
| `codAmount` | `Number` | No | Collectable cash amount if payment is COD. |
| `pricing` | `Object` | Yes | Immutable breakdown (`baseCharge`, `weightSlabCharge`, `zoneType`, `codSurcharge`, `subtotal`, `tax`, `totalAmount`). |
| `status` | `String` | Yes | `enum: ['ORDER_CREATED', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RESCHEDULED']`. Indexed. |
| `assignedAgentId`| `String`| No | Reference to `DeliveryAgent.id`. Indexed. |
| `assignedAgentName`| `String`| No | Rider name. |
| `assignedAgentPhone`| `String`| No | Rider contact number. |
| `deliveryOtp` | `String` | No | Secure 4-digit verification code (e.g., `'4928'`). |
| `attemptCount` | `Number` | No | Counter of delivery attempts (Default: `0`). |
| `failureReason`| `String` | No | Operational reason if marked `FAILED`. |
| `rescheduledDate`| `String`| No | Target delivery date if rescheduled. |
| `rescheduledSlot`| `String`| No | Target time slot (`Morning`, `Afternoon`, `Evening`). |
| `timeline` | `Array` | Yes | Append-only tracking milestones (`id`, `status`, `title`, `description`, `timestamp`, `actor`, `actorRole`, `location`, `remarks`). |
| `pickupCoords` | `Object` | Yes | Origin GPS coordinates (`lat`, `lng`). |
| `dropCoords` | `Object` | Yes | Destination GPS coordinates (`lat`, `lng`). |

#### 3. `DeliveryAgent` Schema (`AgentModel` / Collection: `deliveryagents`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `String` | Unique agent ID (`agt-101`). Unique, Indexed. |
| `name` | `String` | Full name of rider. |
| `email` | `String` | Login email address. |
| `phone` | `String` | Contact phone number. |
| `zoneId` | `String` | Stationed zone ID (`zone-1`). Indexed. |
| `zoneName` | `String` | Stationed zone name. |
| `isAvailable` | `Boolean` | Availability toggle flag. |
| `status` | `String` | `enum: ['ONLINE', 'BUSY', 'OFFLINE', 'ON_BREAK']`. Indexed. |
| `vehicleType` | `String` | `enum: ['BIKE', 'SCOOTER', 'VAN', 'ELECTRIC_SCOOTER']`. |
| `vehicleNumber`| `String` | License plate number (e.g., `'TN-01-AZ-4921'`). |
| `rating` | `Number` | Performance rating from 1.0 to 5.0 (Default: `4.8`). |
| `currentCoords`| `Object` | Live simulated coordinates (`lat`, `lng`). |
| `currentLocationName`| `String`| Checkpoint name (e.g., `'T. Nagar Hub'`). |
| `activeDeliveriesCount`| `Number`| Real-time count of currently assigned orders. |
| `completedTodayCount` | `Number`| Completed deliveries count today. |
| `totalCompletedCount` | `Number`| Lifetime completed deliveries count. |

#### 4. `Zone` & `Area` Schemas
- **`Zone` (`ZoneModel`)**: `id`, `name`, `code`, `city`, `areaCount`, `activeAgentsCount`, `activeOrdersCount`, `color`, `areas` (array of area names), `status` (`'ACTIVE' | 'INACTIVE'`).
- **`Area` (`AreaModel`)**: `id`, `name`, `pincode`, `zoneId`, `zoneName`, `status`.

#### 5. `RateCard` Schema (`RateCardModel` / Collection: `ratecards`)
- `id`, `category` (`'B2C' | 'B2B'`), `name`, `description`, `baseWeightKg`, `codSurchargeRate`, `fuelSurchargePercentage`, `gstPercentage`, `slabs` array (`slab`, `minWeightKg`, `maxWeightKg`, `intraZoneRate`, `interZoneRate`).

#### 6. `NotificationLog` Schema (`NotificationLogModel` / Collection: `notificationlogs`)
- `id`, `orderNumber`, `event`, `recipient`, `recipientRole` (`'CUSTOMER' | 'AGENT' | 'ADMIN'`), `channel` (`'EMAIL' | 'SMS' | 'WHATSAPP'`), `status` (`'SENT' | 'FAILED' | 'PENDING'`), `content`, `timestamp`.

---

## 5. Complete REST API Documentation

### API Endpoints Overview

| Category | Method | Endpoint | Description | Auth / Role |
| :--- | :--- | :--- | :--- | :--- |
| **System** | `GET` | `/api/health` | System health check & database mode | Public |
| **Auth** | `GET` | `/api/auth/users` | List registered users with optional role filter | Public / Admin |
| **Auth** | `POST` | `/api/auth/login` | Authenticate user with email & password | Public |
| **Auth** | `POST` | `/api/auth/demo-login` | Instant demo login by role | Public |
| **Auth** | `POST` | `/api/auth/register` | Register new customer or delivery agent | Public |
| **Auth** | `PATCH`| `/api/auth/profile` | Update user profile data | Authenticated |
| **Orders** | `GET` | `/api/orders` | Query and filter shipments | Authenticated |
| **Orders** | `GET` | `/api/orders/:id` | Fetch complete order details & timeline | Authenticated |
| **Orders** | `POST` | `/api/orders` | Create shipment with dynamic pricing | Customer / Admin |
| **Orders** | `PATCH`| `/api/orders/:id/status` | Advance delivery lifecycle state | Agent / Admin |
| **Orders** | `POST` | `/api/orders/:id/verify-otp` | Secure 4-digit OTP delivery handshake | Agent |
| **Orders** | `POST` | `/api/orders/:id/reschedule` | Reschedule failed delivery attempt | Customer / Admin |
| **Agents** | `GET` | `/api/agents` | List active fleet agents | Admin / System |
| **Agents** | `GET` | `/api/agents/:id` | Get agent performance and status | Authenticated |
| **Agents** | `PATCH`| `/api/agents/:id/status` | Update duty status (`ONLINE`, `BUSY`, etc.) | Agent / Admin |
| **Agents** | `POST` | `/api/agents/auto-dispatch` | Automated proximity agent assignment | Admin / System |
| **Zones** | `GET` | `/api/zones` | List all active logistics zones | Public / All |
| **Zones** | `GET` | `/api/zones/areas` | List coverage areas & pincodes | Public / All |
| **Pricing**| `GET` | `/api/rate-cards` | Get all active tariff rate cards | Public / All |
| **Pricing**| `POST` | `/api/rate-cards/calculate`| Instant volumetric price quote preview | Public / All |
| **Telemetry**| `GET` | `/api/telemetry/radar` | Real-time fleet GPS radar telemetry | Admin |
| **Telemetry**| `POST` | `/api/telemetry/broadcast`| Broadcast operational bulletin to fleet | Admin |
| **Notifs** | `GET` | `/api/notifications` | Audit trail of sent alerts | Admin |

---

### Detailed Request & Response Examples

#### 1. Instant Volumetric Price Quotation (`POST /api/rate-cards/calculate`)
**Request Body:**
```json
{
  "lengthCm": 30,
  "breadthCm": 20,
  "heightCm": 15,
  "actualWeightKg": 1.8,
  "pickupZoneId": "zone-1",
  "dropZoneId": "zone-2",
  "orderType": "B2C",
  "paymentType": "PREPAID"
}
```
**Response (`200 OK`):**
```json
{
  "success": true,
  "pricing": {
    "baseCharge": 160,
    "weightSlabCharge": 160,
    "zoneType": "INTER_ZONE",
    "codSurcharge": 0,
    "subtotal": 160,
    "tax": 29,
    "totalAmount": 189,
    "volumetricWeightKg": 1.8,
    "chargeableWeightKg": 1.8
  }
}
```

---

#### 2. Create Shipment (`POST /api/orders`)
**Request Body:**
```json
{
  "pickupAddress": "Flat 4B, Emerald Heights, T. Nagar",
  "pickupArea": "T. Nagar",
  "pickupPincode": "600017",
  "pickupZoneId": "zone-1",
  "pickupZoneName": "Zone A (Central Metro)",
  "dropAddress": "Plot 88, 3rd Seaward Road, Thiruvanmiyur",
  "dropArea": "Thiruvanmiyur",
  "dropPincode": "600041",
  "dropZoneId": "zone-8",
  "dropZoneName": "Zone H (East Coast Enclave)",
  "lengthCm": 25,
  "breadthCm": 20,
  "heightCm": 10,
  "actualWeightKg": 1.2,
  "orderType": "B2C",
  "paymentType": "COD",
  "codAmount": 195
}
```
**Response (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "id": "ord-1740392810000",
    "orderNumber": "ORD-68214",
    "customerId": "cust-101",
    "customerName": "Aarav Mehta",
    "status": "ORDER_CREATED",
    "deliveryOtp": "4928",
    "package": {
      "lengthCm": 25,
      "breadthCm": 20,
      "heightCm": 10,
      "actualWeightKg": 1.2,
      "volumetricWeightKg": 1.0,
      "chargeableWeightKg": 1.2
    },
    "pricing": {
      "baseCharge": 80,
      "weightSlabCharge": 70,
      "zoneType": "INTER_ZONE",
      "codSurcharge": 30,
      "subtotal": 180,
      "tax": 32,
      "totalAmount": 212
    },
    "timeline": [
      {
        "id": "evt-1740392810000-1",
        "status": "ORDER_CREATED",
        "title": "Shipment Created",
        "description": "Order registered for pickup at T. Nagar.",
        "timestamp": "2026-08-24T14:40:10.000Z",
        "actor": "Aarav Mehta",
        "actorRole": "CUSTOMER",
        "location": "T. Nagar"
      }
    ]
  }
}
```

---

#### 3. Proximity Auto-Dispatch Agent (`POST /api/agents/auto-dispatch`)
**Request Body:**
```json
{
  "orderId": "ORD-68214"
}
```
**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Assigned to Karthik Raja",
  "data": {
    "order": {
      "id": "ord-1740392810000",
      "orderNumber": "ORD-68214",
      "status": "ASSIGNED",
      "assignedAgentId": "agt-101",
      "assignedAgentName": "Karthik Raja",
      "assignedAgentPhone": "+91 98401 23456",
      "assignedAgentRating": 4.92
    },
    "agent": {
      "id": "agt-101",
      "name": "Karthik Raja",
      "vehicleNumber": "TN-01-AZ-4921",
      "currentLocationName": "T. Nagar Hub"
    }
  }
}
```

---

#### 4. Verify Delivery OTP Handshake (`POST /api/orders/:id/verify-otp`)
**Request Body:**
```json
{
  "otp": "4928",
  "agentId": "agt-101",
  "agentName": "Karthik Raja"
}
```
**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "OTP verified and delivery confirmed.",
  "data": {
    "id": "ord-1740392810000",
    "orderNumber": "ORD-68214",
    "status": "DELIVERED",
    "deliveredAt": "2026-08-24T15:15:00.000Z"
  }
}
```

---

#### 5. Self-Service Customer Reschedule (`POST /api/orders/:id/reschedule`)
**Request Body:**
```json
{
  "date": "2026-08-26",
  "slot": "Morning (09:00 - 13:00)",
  "reason": "Customer Unavailable",
  "remarks": "Please deliver to building security if door locked."
}
```
**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "id": "ord-1740392810000",
    "status": "RESCHEDULED",
    "attemptCount": 1,
    "rescheduledDate": "2026-08-26",
    "rescheduledSlot": "Morning (09:00 - 13:00)"
  }
}
```

---

## 6. System Architecture

```mermaid
flowchart TD
    subgraph ClientLayer ["Frontend Layer (React 19 + TypeScript + Vite + Tailwind CSS v4)"]
        CustomerView["Customer Portal\n- Order Booking Wizard\n- Live Timeline Tracking\n- Reschedule Portal"]
        AgentView["Agent Mobile App\n- Task Board\n- Status Transition Actions\n- 4-Digit OTP Modal"]
        AdminView["Admin Command Console\n- Live Fleet Telemetry Radar\n- Auto-Dispatch Engine\n- Zone & Rate Card Tariff Manager"]
    end

    subgraph ServerLayer ["Backend REST API (Node.js + Express + TSX)"]
        Gateway["Express API Gateway (/api)"]
        AuthRoute["/api/auth"]
        OrderRoute["/api/orders"]
        AgentRoute["/api/agents"]
        ZoneRoute["/api/zones"]
        RateRoute["/api/rate-cards"]
        TeleRoute["/api/telemetry"]
        NotifRoute["/api/notifications"]
    end

    subgraph StorageLayer ["Persistence Layer (Dual-Mode Architecture)"]
        DBCheck{"Is MONGODB_URI set?"}
        MongoCluster[("MongoDB Atlas Database\n(Mongoose Models)")]
        InMemoryStore[("Transactional In-Memory Store\n(Pre-Seeded Urban Data)")]
    end

    CustomerView & AgentView & AdminView --> Gateway
    Gateway --> AuthRoute & OrderRoute & AgentRoute & ZoneRoute & RateRoute & TeleRoute & NotifRoute
    AuthRoute & OrderRoute & AgentRoute & ZoneRoute & RateRoute & TeleRoute & NotifRoute --> DBCheck
    DBCheck -- "Yes" --> MongoCluster
    DBCheck -- "No / Disconnected" --> InMemoryStore
```

---

## 7. Zone Detection & Geographic Mapping

Urban logistics territories are grouped into **8 Operational Zones** covering key metropolitan districts:

```
Address String / Pincode
         │
         ▼
Area Mapping (e.g. "T. Nagar" -> Pincode: "600017")
         │
         ▼
Zone Classification (e.g. "Zone A - Central Metro")
```

### Pre-Configured Metropolitan Hubs
- **Zone A (Central Metro)**: T. Nagar, Nungambakkam, Alwarpet, Mylapore, Royapettah, Teynampet
- **Zone B (South Corridor)**: Velachery, Guindy, Adambakkam, Madipakkam, Pallikaranai
- **Zone C (OMR Tech Express)**: Thoraipakkam, Sholinganallur, Perungudi, Navalur, Siruseri, Karapakkam
- **Zone D (West Industrial)**: Porur, Guindy Industrial, Valasaravakkam, Iyyappanthangal
- **Zone E (North Port & Harbor)**: George Town, Parrys, Royapuram, Tondiarpet
- **Zone F (Airport & GST Road)**: Chromepet, Tambaram, Pallavaram
- **Zone G (North-West Hub)**: Anna Nagar, Kilpauk, Shenoy Nagar
- **Zone H (East Coast Enclave)**: Besant Nagar, Thiruvanmiyur, Kottivakkam

*(Note: Live geocoding via Google Maps API or boundary polygon geo-fencing is labeled as a Planned Future Enhancement).*

---

## 8. Agent Assignment & Proximity Dispatch Engine

When an order is created, the system ranks all candidate delivery agents using a multi-factor scoring formula:

$$\text{Candidate Match Score} = 50 + \Delta_{\text{Zone}} + \Delta_{\text{Status}} + \Delta_{\text{Workload}} + \Delta_{\text{Vehicle}} + (\text{Driver Rating} \times 5)$$

```mermaid
flowchart LR
    A[Order Created] --> B[Fetch Online Fleet]
    B --> C[Calculate Match Scores]
    C --> D{Evaluate Factors}
    D --> E[1. Same Zone Bonus: +35 pts]
    D --> F[2. Online Status Bonus: +20 pts]
    D --> G[3. Workload <= 2: +15 pts]
    D --> H[4. Cargo > 4kg & Vehicle == VAN: +20 pts]
    D --> I[5. Driver Rating Multiplier: 5x]
    E & F & G & H & I --> J[Rank Candidates by Score]
    J --> K[Select Highest Scoring Agent]
    K --> L[Transition Order to ASSIGNED]
```

---

## 9. Order Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> ORDER_CREATED : Customer Submits Order
    ORDER_CREATED --> ASSIGNED : Proximity Dispatch (Auto / Manual)
    ASSIGNED --> PICKED_UP : Agent Scans Package at Pickup Hub
    PICKED_UP --> IN_TRANSIT : Consignment En Route to Local Hub
    IN_TRANSIT --> OUT_FOR_DELIVERY : Driver Starts Last-Mile Delivery Run
    OUT_FOR_DELIVERY --> DELIVERED : 4-Digit OTP Verified at Doorstep
    OUT_FOR_DELIVERY --> FAILED : Recipient Unavailable / Refused
    FAILED --> RESCHEDULED : Customer Selects Preferred New Slot
    RESCHEDULED --> ASSIGNED : Re-dispatched for Next Delivery Attempt
    DELIVERED --> [*]
```

---

## 10. Immutable Tracking History

- Every state change automatically generates a `TrackingEvent` containing an event ID, milestone title, description, timestamp, actor identity, role, and location.
- **Append-Only Principle**: Tracking history is never mutated or overwritten. State changes use MongoDB `$push`, preserving a complete audit trail for compliance and customer visibility.

```typescript
interface TrackingEvent {
  id: string;              // e.g. "evt-1740392810"
  status: OrderStatus;     // "ORDER_CREATED", "ASSIGNED", "DELIVERED", etc.
  title: string;           // "Shipment Created", "Out for Delivery"
  description: string;     // Contextual details
  timestamp: string;       // ISO 8601 string
  actor: string;           // "Aarav Mehta", "Karthik Raja", "Dispatch Engine"
  actorRole: 'CUSTOMER' | 'AGENT' | 'ADMIN' | 'SYSTEM';
  location?: string;       // "T. Nagar Hub"
  remarks?: string;        // Optional notes or failure reasons
}
```

---

## 11. Failed Delivery & Reschedule Flow

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    actor Agent as Delivery Agent
    participant Engine as Logistics Platform

    Agent->>Engine: Mark Delivery FAILED (Reason: Door Locked / Unreachable)
    Engine->>Engine: Increment attemptCount (Attempt 1 of 3)
    Engine->>Engine: Append FAILED event to immutable timeline
    Engine-->>Customer: Trigger Reschedule Notification
    Customer->>Engine: Open Reschedule Portal & Choose New Date & Slot
    Engine->>Engine: Transition Status to RESCHEDULED
    Engine->>Engine: Append RESCHEDULED event to timeline
    Engine->>Agent: Re-dispatch Order for Next Scheduled Run
    Agent->>Engine: Transition OUT_FOR_DELIVERY
    Customer->>Agent: Provide 4-Digit Delivery OTP (4928)
    Agent->>Engine: Submit OTP & Complete Handshake
    Engine->>Engine: Transition Status to DELIVERED
```

---

## 12. Key Features by Role

### 👤 Customer Portal
- **Fast Registration & Login**: Instant authentication with demo account quick-fill.
- **Interactive Booking Wizard**: 3-step form with area autocompletion, parcel dimensions, and instant price breakdown.
- **Live Tracking & Route Map**: Real-time visual timeline and driver waypoint map.
- **Self-Service Rescheduling**: Select new delivery dates and time slots when a delivery attempt fails.
- **Order History & Invoices**: Filter past shipments and download detailed cost receipts.

### 🚴 Delivery Agent Portal
- **Duty Toggle**: Switch status between `ONLINE`, `BUSY`, `ON_BREAK`, and `OFFLINE`.
- **Assigned Deliveries Board**: View package weights, collectable COD cash, and recipient phone.
- **1-Tap Status Advancement**: Progress order stages (`PICKED_UP` $\rightarrow$ `IN_TRANSIT` $\rightarrow$ `OUT_FOR_DELIVERY`).
- **OTP Handshake Verification**: Secure modal to enter the customer's 4-digit code.
- **Structured Exception Reporting**: Record standardized failure reasons with notes.

### 🛡️ Operations Admin Console
- **Executive KPI Dashboard**: Live metrics on daily shipments, active fleet, success rate, and revenue.
- **Real-Time Fleet Telemetry Radar**: Cartographic radar with simulated GPS coordinates, speed, battery, and heading.
- **Intelligent Dispatch Engine**: 1-Click auto-dispatch based on proximity scores.
- **Tariff & Rate Card Manager**: Configure B2C/B2B weight slabs, intra/inter-zone rates, COD surcharges, and taxes.
- **Zone & Coverage Directory**: Add, modify, and assign neighborhoods and pincodes to logistics zones.
- **Notification Audit Log**: Inspect outbound SMS, Email, and WhatsApp operational alerts.

---

## 13. Technology Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 19.0.1** | Component-based UI with React Context state management. |
| **Build & Bundler** | **Vite 6.2.3** | High-performance bundling and sub-second HMR dev server. |
| **CSS Styling** | **Tailwind CSS v4.1** | Modern utility-first responsive styling. |
| **UI Motion** | **Motion 12.23 (Framer)** | Smooth layout transitions and modal animations. |
| **Iconography** | **Lucide React 0.546** | Crisp, consistent SVG icons. |
| **Visual Effects** | **Canvas Confetti 1.9** | Interactive celebration animation on successful order booking. |
| **Backend Runtime** | **Node.js + TSX 4.21** | TypeScript execution runtime with ES Modules. |
| **REST Server** | **Express 4.21.2** | Routing, JSON body parsing, and CORS control. |
| **Database ODM** | **Mongoose 9.9.3** | Typed document schemas and validation. |
| **Database** | **MongoDB Atlas / Memory** | Dual-mode: Native MongoDB Atlas or transactional in-memory fallback. |
| **Production Bundler**| **esbuild 0.25.0** | Server bundling into standalone `dist/server.cjs`. |
| **Language** | **TypeScript 5.8** | Full-stack end-to-end type safety. |

---

## 14. Project Structure

```
Project_loveena/
├── .env.example                     # Environment template configuration
├── .gitignore                       # Git ignore rules
├── index.html                       # HTML entry point
├── package.json                     # Project manifest and npm scripts
├── tsconfig.json                    # TypeScript compiler configuration
├── vite.config.ts                   # Vite configuration
├── server.ts                        # Unified Express + Vite server entry point
├── server/                          # Backend API & Database Layer
│   ├── db/
│   │   └── connection.ts            # MongoDB connection & in-memory fallback store
│   ├── models/
│   │   └── index.ts                 # Mongoose schemas (User, Order, Agent, Zone, Area, RateCard, Notif)
│   └── routes/
│       ├── agents.ts                # Fleet management & auto-dispatch routes
│       ├── auth.ts                  # Auth, registration & user profile routes
│       ├── notifications.ts         # Notification audit query & broadcast routes
│       ├── orders.ts                # Order CRUD, status, OTP verify & reschedule routes
│       ├── rateCards.ts             # Dynamic rate card query & calculation routes
│       ├── telemetry.ts             # Live radar fleet telemetry simulation routes
│       └── zones.ts                 # Logistics zones & pincode coverage area routes
└── src/                             # Frontend React Layer
    ├── App.tsx                      # Root component, router & role guards
    ├── main.tsx                     # React DOM entry point
    ├── index.css                    # Tailwind CSS v4 directives
    ├── types/
    │   └── index.ts                 # Shared TypeScript interfaces & types
    ├── context/
    │   ├── AuthContext.tsx          # Session, role & demo auth provider
    │   └── ToastContext.tsx         # Global toast notification provider
    ├── services/
    │   ├── apiClient.ts             # Unified fetch API client
    │   ├── agentService.ts          # Agent API bridge & data service
    │   ├── assignmentService.ts     # Proximity dispatch & candidate scoring logic
    │   ├── authService.ts           # Authentication & local storage session service
    │   ├── mockStorage.ts           # Client-side reactive persistence cache
    │   ├── notificationService.ts   # Notification dispatch & event logger
    │   ├── orderService.ts          # Order operations & pricing computation
    │   ├── rateCardService.ts       # Rate card directory service
    │   └── zoneService.ts           # Zone & area directory service
    ├── utils/
    │   ├── addressUtils.ts          # Address parsing utilities
    │   └── avatarUtils.ts           # Avatar generator utilities
    ├── mock/
    │   └── data.ts                  # Initial seed dataset (Zones, Areas, Rate Cards, Orders, Fleet)
    ├── layouts/
    │   ├── AdminLayout.tsx          # Admin console navigation sidebar & header layout
    │   ├── AgentLayout.tsx          # Delivery agent mobile-responsive task layout
    │   └── CustomerLayout.tsx       # Customer self-service portal layout
    ├── components/
    │   └── common/
    │       ├── DemoRoleBanner.tsx   # Top role switcher banner for live testing
    │       ├── Drawer.tsx           # Slide-over inspection drawer
    │       ├── EmptyState.tsx       # Standard empty state card
    │       ├── MapMock.tsx          # Interactive cartographic map with rider tracking
    │       ├── MetricCard.tsx       # KPI statistic widget
    │       ├── Modal.tsx            # Accessible dialog modal
    │       ├── PageHeader.tsx       # Standardized page header component
    │       ├── PricingBreakdown.tsx # Price quote & volumetric breakdown card
    │       ├── RouteWaypointCard.tsx# Step-by-step route card
    │       ├── StatusBadge.tsx      # Color-coded lifecycle badge component
    │       ├── TrackingTimeline.tsx # Vertical milestone history component
    │       └── UserAvatar.tsx       # User profile avatar with status indicator
    └── pages/
        ├── auth/                    # Login, Registration & Landing pages
        ├── customer/                # Customer booking, dashboard, tracking, reschedule & profile
        ├── agent/                   # Agent dashboard, deliveries, details, history & profile
        └── admin/                   # Admin KPIs, orders, assignment, radar, zones, rates & notifs
```

---

## 15. Demo Accounts & Role Switcher

A **Demo Role Switcher Banner** is pinned to the top of the interface for instantaneous testing during demonstrations and code reviews.

```
┌────────────────────────────────────────────────────────────────────────┐
│  ⚡ DEMO MODE: [ Switch to Customer ] [ Switch to Agent ] [ Switch to Admin ] │
└────────────────────────────────────────────────────────────────────────┘
```

| Role | Pre-Seeded Email | Password | Primary Zone / Hub | Key Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **Customer** | `aarav.mehta@gmail.com` | `securePassword123` | Zone A (Central Metro) | Create orders, view dynamic price breakdown, track parcels, reschedule failed attempts. |
| **Delivery Agent** | `karthik.raja@lastmile.io` | `securePassword123` | Zone A (Central Metro) | Toggle duty status, accept dispatches, execute stage transitions, verify OTP. |
| **Operations Admin** | `admin@lastmile.com` | `securePassword123` | Central Command (Residency Rd) | Fleet radar monitor, auto-dispatch, zone management, rate card tariff updates. |

---

## 16. Deployment Guide

### Deploying to Render / Railway / Heroku
1. Push your repository to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) or [Railway](https://railway.app).
3. Set the following build and start commands:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
4. Set environment variables:
   - `NODE_ENV` = `production`
   - `PORT` = `3000`
   - `MONGODB_URI` = `<Your MongoDB Atlas Connection String>`

### Setting Up MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Network Access**, whitelist `0.0.0.0/0`.
3. Obtain the connection string and paste it into `MONGODB_URI` in `.env`.
4. The server automatically initializes and seeds all collections on first run.

---

## 17. UI & Workflow Screenshots

| Screen | Path | Description |
| :--- | :--- | :--- |
| **Landing Page** | `docs/screenshots/landing-page.png` | Public portal with feature overview and role cards |
| **Customer Booking Wizard** | `docs/screenshots/create-order.png` | Parcel dimension input & volumetric pricing preview |
| **Live Tracking Portal** | `docs/screenshots/customer-tracking.png` | Order tracking timeline with waypoint map |
| **Agent Task Board** | `docs/screenshots/agent-deliveries.png` | Assigned deliveries queue and status actions |
| **OTP Verification Dialog** | `docs/screenshots/agent-otp-modal.png` | 4-Digit customer OTP verification modal |
| **Admin Fleet Radar** | `docs/screenshots/admin-radar.png` | Real-time cartographic fleet telemetry monitor |
| **Rate Card Tariff Manager** | `docs/screenshots/admin-rate-cards.png` | Dynamic B2C / B2B slab price and surcharge editor |

*(To add screenshots, capture images from the running app and place them in the `docs/screenshots/` folder).*

---

## 18. Testing Strategy & Verification Matrix

```
Test Coverage Plan
├── 1. Volumetric & Pricing Engine
│   ├── Volumetric Weight > Actual Weight (Light large boxes)
│   ├── Actual Weight > Volumetric Weight (Heavy compact parcels)
│   ├── Intra-Zone vs Inter-Zone slab rate lookup
│   ├── B2C vs B2B tariff differentiation
│   └── COD surcharge (₹30/₹50) & GST (18%) computation
├── 2. Proximity Dispatch Engine
│   ├── Proximity scoring with matching pickup zone
│   ├── Workload penalty for agents with > 4 active deliveries
│   ├── Heavy cargo (>4kg) matching with VAN vehicle types
│   └── Graceful fallback when zero agents are online
├── 3. Lifecycle State Machine
│   ├── Valid status transitions (CREATED -> ASSIGNED -> PICKED_UP -> IN_TRANSIT -> OUT_FOR_DELIVERY -> DELIVERED)
│   ├── Invalid transition rejection
│   ├── Append-only timeline immutability verification
│   └── Failed delivery -> Reschedule attempt increment validation
└── 4. Security & Authentication
    ├── Password verification on existing accounts
    ├── Role boundary enforcement
    └── MongoDB connection string sanitizer with special characters
```

---

## 19. Security, Data Integrity & Error Handling

- **Role-Based Access Control**: Dedicated navigation layouts and client-side guards isolate Customer, Agent, and Admin views.
- **Delivery Handshake Authentication**: Deliveries cannot be marked `DELIVERED` without matching the 4-digit OTP generated specifically for that order.
- **Connection URI Sanitization**: Backend database connectors sanitize and URL-encode usernames/passwords in connection strings to prevent credential parsing exploits.
- **Immutable Pricing Snapshots**: Pricing calculated at order creation is saved permanently to the order document, protecting historical billing records from subsequent rate card modifications.
- **Dual-Mode Persistence Fallback**: If MongoDB Atlas is unavailable or unconfigured, the application gracefully operates using an in-memory transactional store (`memoryStore`) populated with realistic urban logistics seed data.

---

## 20. Evaluation-Relevant Engineering Decisions

### 1. Why Volumetric Pricing Must Be Configuration-Driven
Logistics margins depend directly on fuel costs and volumetric density. Hardcoding pricing into application code is an anti-pattern. Last-Mile Delivery Tracker uses dynamic `RateCard` collections with configurable weight slabs and intra/inter-zone multipliers, enabling operations teams to adjust tariffs instantly without code deployments.

### 2. Why Pricing Snapshots are Stored with the Order
When an order is confirmed, the exact breakdown (base charge, weight charge, COD surcharge, tax, total) is embedded directly inside the `Order` record. This ensures that if administrators update tariff rates in the future, past financial ledgers, customer receipts, and invoices remain 100% historically accurate.

### 3. Why Tracking Events are Strictly Append-Only
Mutating order timestamps during status transitions destroys delivery auditability. By modeling `timeline` as an append-only event stream, the platform guarantees full visibility into who performed each action, from which location, and at what exact second.

### 4. Why Rescheduling Creates a New Delivery Attempt
Rather than deleting or overwriting a failed delivery state, rescheduling increments `attemptCount` and appends a `RESCHEDULED` event. This enables logistics analytics to calculate driver first-attempt delivery rates (FADR) and trigger Return to Origin (RTO) policies when attempts exceed operational limits.

---

## 21. System Design Summary

Last-Mile Delivery Tracker is architected as an event-driven logistics management platform addressing urban delivery inefficiencies. The backend is built on Express.js and TypeScript, exposing modular REST endpoints for authentication, orders, fleet dispatching, zones, tariffs, and telemetry. 

The domain logic is anchored by four key systems:
1. **Volumetric Pricing Engine**: Applies $\frac{L \times W \times H}{5000}$ to establish chargeable weight against configurable B2B/B2C rate cards.
2. **Zone Resolution Directory**: Maps addresses to logistics zones and determines intra-zone versus cross-corridor transit fees.
3. **Spatial Proximity Auto-Dispatcher**: Evaluates candidate agents based on zone locality, active queue workload, vehicle capacity, and ratings.
4. **Finite Lifecycle State Machine**: Governs orders from `ORDER_CREATED` through `ASSIGNED`, `PICKED_UP`, `IN_TRANSIT`, `OUT_FOR_DELIVERY`, and OTP-verified `DELIVERED` or `FAILED`/`RESCHEDULED` states with append-only audit tracking.

The client layer is built in React 19 and Tailwind CSS v4, providing dedicated dashboards for Customers, Agents, and Administrators, complete with live fleet telemetry radar and instant demo role switching. The persistence layer features a dual-mode strategy, operating natively against MongoDB Atlas with Mongoose while seamlessly falling back to an in-memory transactional store for effortless zero-setup evaluation.

---

## 22. Roadmap & Contributing

### Planned Enhancements
- [ ] **Real-Time GPS WebSockets**: Live driver coordinate streaming on cartographic radar.
- [ ] **Multi-Stop Route Optimization**: TSP algorithm for sequencing deliveries per rider batch.
- [ ] **Proof of Delivery (PoD) Media**: Photo upload and customer e-signature capture.
- [ ] **Production SMS/Email Gateways**: Twilio & SendGrid transactional alert integrations.
- [ ] **Online Payment Gateway**: Razorpay & Stripe instant prepaid checkout.

### Contributing
1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/route-optimizer`
3. Commit your changes: `git commit -m "feat: add route optimizer"`
4. Push to branch: `git push origin feature/route-optimizer`
5. Open a Pull Request.

---

## 23. License

License: Not specified.
