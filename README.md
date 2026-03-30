# Multi-Level Parking Lot System

A low-level design implementation of an interview-grade parking lot management system in TypeScript. Built with SOLID principles, Gang of Four design patterns, and clean architecture concepts.

---

## 🎯 Feature Overview

### Functional Capabilities

1. **Three Parking Slot Types**
   - **SMALL**: For 2-wheelers
   - **MEDIUM**: For cars
   - **LARGE**: For buses

2. **Vehicle Parking with Smart Slot Assignment**
   - Assigns nearest available compatible slot based on entry gate
   - **Fallback hierarchy** (smaller vehicles can use larger slots):
     - 2-wheeler → SMALL → MEDIUM → LARGE
     - Car → MEDIUM → LARGE
     - Bus → LARGE only

3. **Entry & Exit Flow**
   - **park()**: Issues parking ticket with vehicle details, assigned slot, entry time
   - **exit()**: Calculates charges based on **allocated slot type** (not vehicle type), generates bill

4. **Configurable Pricing**
   - Different hourly rates per slot type
   - Billing rounds up fractional hours to full hours (e.g., 1.2 hours → 2 hours)

5. **Multiple Entry Gates**
   - Supports configurable entry gates at any position
   - Nearest gate calculation uses linear distance
   - Distance = |slotPosition - gatePosition|

6. **Real-time Status Reporting**
   - Returns available/occupied slot counts by type
   - Updates in real-time after each park/exit operation

---

## 🏗️ Architecture Overview

### Core Design Patterns Applied

| Pattern           | Where                                             | Why                                                                   |
| ----------------- | ------------------------------------------------- | --------------------------------------------------------------------- |
| **Facade**        | `ParkingLotManager`                               | Hides complexity; exposes simple park/exit/status API                 |
| **Strategy**      | `PricingCalculator`, `SlotAssignmentStrategy`     | Encapsulate variable behaviors (pricing, slot assignment); extensible |
| **Builder**       | `ParkingTicketBuilder`, `BillBuilder`             | Construct immutable complex objects cleanly                           |
| **Value Object**  | `Vehicle`, `ParkingSlot`, `Bill`, `ParkingTicket` | Immutable domain data; prevents accidental mutations                  |
| **State Machine** | `ParkingSlot`                                     | Slot transitions: available ↔ occupied                                |

### SOLID Principles

✅ **Single Responsibility Principle (SRP)**

- `Vehicle` → holds vehicle data only
- `ParkingSlot` → manages slot occupancy state
- `SlotPool` → manages slot collection
- `PricingCalculator` → handles charges only

✅ **Open/Closed Principle (OCP)**

- New pricing models implement `PricingCalculator` interface
- New assignment strategies implement `SlotAssignmentStrategy` interface
- Core code doesn't need modification for extensions

✅ **Liskov Substitution Principle (LSP)**

- All `PricingCalculator` implementations are fully substitutable
- All `SlotAssignmentStrategy` implementations are fully substitutable

✅ **Interface Segregation Principle (ISP)**

- `PricingCalculator` focused only on pricing
- `SlotAssignmentStrategy` focused only on assignment
- Clients don't depend on methods they don't use

✅ **Dependency Inversion Principle (DIP)**

- `ParkingLotManager` depends on `PricingCalculator` and `SlotAssignmentStrategy` abstractions
- Easy to inject different implementations without modifying manager

### Directory Structure

```
src/
├── types/                              # Domain types & enums
│   └── index.ts                        # VehicleType, SlotType, VehicleDetails, etc.
│
├── interfaces/                         # Strategy contract interfaces
│   └── index.ts                        # PricingCalculator, SlotAssignmentStrategy
│
├── models/                             # Core domain objects
│   ├── Vehicle.ts                      # Immutable vehicle data
│   ├── EntryGate.ts                    # Immutable gate with position
│   ├── ParkingSlot.ts                  # Mutable occupancy state
│   ├── ParkingTicket.ts                # Immutable entry ticket + builder
│   └── Bill.ts                         # Immutable exit bill + builder
│
├── strategies/                         # Algorithm implementations
│   ├── PricingCalculator.ts            # StandardPricingCalculator
│   └── SlotAssignmentStrategy.ts       # NearestSlotAssignmentStrategy
│
├── managers/                           # Collection managers
│   ├── SlotPool.ts                     # Manages all parking slots
│   └── GateLookup.ts                   # Manages entry gates
│
├── ParkingLotManager.ts                # Main Facade orchestrator
└── index.ts                            # Public API exports
```

---

## 📖 Usage Guide

### Installation & Setup

```bash
# Install dependencies
bun install

# Run the comprehensive example
bun run example.ts
```

### Example Output

The [ example.ts](example.ts) script demonstrates the complete system in action:

```
======================================================================
🚗 Multi-Level Parking Lot System - Demonstration
======================================================================

✅ Parking lot initialized
  SMALL:  3/3 available
  MEDIUM: 4/4 available
  LARGE:  2/2 available

✅ Vehicle 1 parked: ABC-123 (CAR) → MEDIUM_0
✅ Fallback: BIKE-999 assigned SMALL slot (preferred type)
...
✅ Exit: ABC-123 - Duration: 1.5h → 2h, Total: $30
```

```typescript
import { ParkingLotManager, VehicleType, SlotType } from "./src/index.js";

// Initialize parking lot with configuration
const parkingLot = new ParkingLotManager({
  slotCapacity: {
    [SlotType.SMALL]: 10, // 10 small slots for 2-wheelers
    [SlotType.MEDIUM]: 15, // 15 medium slots for cars
    [SlotType.LARGE]: 5, // 5 large slots for buses
  },
  hourlyRates: {
    [SlotType.SMALL]: 10, // $10/hour
    [SlotType.MEDIUM]: 15, // $15/hour
    [SlotType.LARGE]: 25, // $25/hour
  },
  entryGates: [
    { gateId: "GATE_A", position: 0 },
    { gateId: "GATE_B", position: 50 },
    { gateId: "GATE_C", position: 100 },
  ],
});

// Park a vehicle
const ticket = parkingLot.park(
  {
    licensePlate: "ABC-123",
    vehicleType: VehicleType.CAR,
    ownerName: "John Doe",
  },
  new Date("2026-03-30T09:00:00"),
  SlotType.MEDIUM,
  "GATE_A",
);

console.log("Parked successfully!");
console.log(`Slot assigned: ${ticket.allocatedSlotId}`);
console.log(`Slot type: ${ticket.allocatedSlotType}`);

// Check parking lot status
const status = parkingLot.status();
console.log("Available slots:", status.bySlotType);

// Exit and calculate charges
const bill = parkingLot.exit(
  ticket,
  new Date("2026-03-30T11:30:00"), // 2.5 hours → rounds up to 3 hours
);

console.log(`Bill amount: $${bill.totalAmount}`);
console.log(
  `Duration: ${bill.parkedDurationHours} hours @ $${bill.hourlyRatePerType}/hr`,
);
```

---

## 🔑 Key Concepts

### 1. Slot Assignment Algorithm (Nearest Slot)

The `NearestSlotAssignmentStrategy` finds the closest available slot:

1. **Determine compatible types** for the vehicle (fallback hierarchy)
2. **Filter available slots** to only compatible types
3. **Calculate distances** from entry gate to each slot
4. **Return the slot with minimum distance**

**Example: Car enters at Gate A (position 0)**

```
Available MEDIUM slots: M1 (pos 10), M2 (pos 5), M3 (pos 30)
Distances:              |10-0|=10,  |5-0|=5,   |30-0|=30

Nearest slot: M2 (distance = 5)
```

### 2. Fallback Hierarchy

Vehicles can park in larger slots if preferred types are full:

```
2-wheelers can park in:
  1st choice: SMALL
  2nd choice: MEDIUM
  3rd choice: LARGE

Cars can park in:
  1st choice: MEDIUM
  2nd choice: LARGE

Buses can park in:
  1st choice: LARGE (only)
```

### 3. Billing Based on Allocated Slot Type

**Critical rule:** Charges are based on the **slot type** the vehicle actually used, NOT the vehicle type.

```
Example: 2-wheeler parks in MEDIUM slot for 1.2 hours
  - Allocated slot type: MEDIUM
  - Duration rounded: 2 hours (ceil)
  - Hourly rate for MEDIUM: $15/hr
  - Total: 2 × $15 = $30
```

This designs incentivizes the system to use optimal slot types and prevents abuse.

### 4. Duration Rounding

Billing uses **full-hour rounding (ceiling)**:

```
Duration in hours    Rounded to   Charge
0.5 hours           1 hour
1 hour              1 hour
1.2 hours           2 hours ⬅️ ceil(1.2) = 2
1.99 hours          2 hours
2 hours             2 hours
```

---

## 🧪 Testing & Verification

### Unit Test Scenarios

#### Slot Assignment

```typescript
// Test: 2-wheeler falls back to MEDIUM when SMALL full
const lot = new ParkingLotManager({...});

// Fill all SMALL slots
for (let i = 0; i < 10; i++) {
  lot.park({...TWO_WHEELER...}, ..., SlotType.SMALL, 'GATE_A');
}

// 11th 2-wheeler should get a MEDIUM slot
const ticket = lot.park({...TWO_WHEELER...}, ..., SlotType.SMALL, 'GATE_A');
assert(ticket.allocatedSlotType === SlotType.MEDIUM);
```

#### Nearest Slot Calculation

```typescript
// Test: Nearest slot wins despite type preference
const lot = new ParkingLotManager({
  entryGates: [
    { gateId: 'GATE_A', position: 0 },
    { gateId: 'GATE_B', position: 50 },
  ],
  ...
});

// MEDIUM slots at positions 10, 30
// LARGE slots at positions 5, 35
// Vehicle enters at GATE_A (position 0)

const ticket = lot.park({...CAR...}, ..., SlotType.MEDIUM, 'GATE_A');
// Nearest MEDIUM-compatible slot is LARGE at position 5
// (Smaller distance than MEDIUM at position 10)
// Result: Vehicle parks in the LARGE slot at position 5
```

#### Billing Accuracy

```typescript
// Test: 1.5 hour duration rounds up to 2 hours
const entryTime = new Date('2026-03-30T09:00:00');
const exitTime = new Date('2026-03-30T10:30:00'); // 1.5 hours

const ticket = lot.park({...CAR...}, entryTime, SlotType.MEDIUM, 'GATE_A');
const bill = lot.exit(ticket, exitTime);

assert(bill.parkedDurationHours === 2); // Rounded up
assert(bill.totalAmount === 30);        // 2 hours × $15/hour
```

### Integration Test Flow

```typescript
// Complete flow: park → status update → exit → bill generation
const lot = new ParkingLotManager({...});

// Initial status
let status = lot.status();
console.log(status.bySlotType[SlotType.MEDIUM].available); // e.g., 15

// Park
const ticket = lot.park({...}, now, SlotType.MEDIUM, 'GATE_A');
status = lot.status();
console.log(status.bySlotType[SlotType.MEDIUM].available); // e.g., 14

// Exit
const bill = lot.exit(ticket, later);
status = lot.status();
console.log(status.bySlotType[SlotType.MEDIUM].available); // e.g., 15 (restored)
```

---

## 🎯 Design Decisions & Rationale

### 1. Immutable Domain Objects

**Decision:** Core models (Vehicle, Ticket, Bill) are immutable; only occupancy state is mutable.

**Why:**

- Prevents accidental mutations that hide bugs
- Easier to reason about and test
- Safe for concurrent access (in future)
- TypeScript `readonly` enforces at compile time

### 2. Linear Distance for "Nearest Slot"

**Decision:** Use simple linear distance = |slot_position - gate_position|

**Why:**

- Interview level: simple, understandable algorithm
- Matches real-world parking lot layouts (slots in rows)
- Sufficient for the requirements
- Easy to extend to 2D/3D distance in the future

### 3. Full-Hour Rounding for Billing

**Decision:** Fractional hours round UP to next full hour.

**Why:**

- Simpler billing model (no per-minute tracking)
- Aligns with typical parking lot practices
- KISS principle: avoid over-complication
- Easy to change if needed (just modify `PricingCalculator`)

### 4. Slot-Type-Based Billing

**Decision:** Charge based on ALLOCATED slot type, not vehicle type.

**Why:**

- Prevents gaming: incentivizes using appropriate slot types
- Reflects real-world practice: resource cost is slot size
- Cleaner separation: vehicle type only affects assignment, not pricing

### 5. Strategy Injection

**Decision:** `PricingCalculator` and `SlotAssignmentStrategy` are injected/configurable.

**Why:**

- OCP: Easy to add new pricing models without modifying core
- Testable: Can inject mock strategies
- Extensible: Dynamic pricing, ML-based assignment in future

### 6. Facade Pattern at Top Level

**Decision:** `ParkingLotManager` exposes only 3 methods: park(), exit(), status()

**Why:**

- Hides internal complexity: users don't see managers, strategies, etc.
- Stable API: internal refactoring doesn't break callers
- Clear responsibilities: manager is orchestrator, not implementer

---

## 📝 Design Principles Reference

### SOLID: Single Responsibility Principle

Each class has ONE reason to change:

- `Vehicle`: only if vehicle data structure changes
- `SlotPool`: only if slot storage strategy changes
- `PricingCalculator`: only if pricing logic changes

### SOLID: Open/Closed Principle

Open for extension (new strategies), closed for modification (core code untouched):

```typescript
// Add new pricing model WITHOUT changing existing code
class PeakHourPricingCalculator implements PricingCalculator {
  // Different pricing logic
}

const lot = new ParkingLotManager({..., pricingCalculator: new PeakHourPricingCalculator()});
```

### SOLID: Dependency Inversion

High-level module (ParkingLotManager) depends on abstractions (interfaces), not concrete classes:

```typescript
class ParkingLotManager {
  // Depends on interface, not StandardPricingCalculator
  private pricingCalculator: PricingCalculator;
}
```

### KISS: Keep It Simple, Stupid

- No database layer (interviews don't require it)
- No async/promises (synchronous only)
- Linear distance (not 2D/3D)
- Full-hour billing (not per-minute)

### DRY: Don't Repeat Yourself

- Distance calculation centralized in `EntryGate.distanceTo()`
- Slot lookup centralized in `SlotPool`
- Pricing logic centralized in `PricingCalculator`

### YAGNI: You Aren't Gonna Need It

- No payment gateway (out of scope)
- No reservations (not requested)
- No analytics (not requested)
- No persistence/database (not needed for interview)

---

## 🚀 Future Extensions

These would require minimal changes due to SRP and OCP:

1. **Dynamic Pricing**: Extend `PricingCalculator` with time-of-day rates
2. **Occupancy-Balancing Assignment**: Extend `SlotAssignmentStrategy`
3. **Reservation System**: Add `ReservationManager` without touching core
4. **Payment Integration**: Add `PaymentProcessor` interface + impl
5. **Analytics**: Add event logging to `ParkingLotManager` hook points
6. **Database**: Move state from memory to persistent storage
7. **Async Operations**: Wrap with async/await if needed

---

## 🧬 Class Relationships

```
┌─────────────────────────────────────────────────────┐
│          ParkingLotManager (Facade)                 │
└──────────┬──────────┬──────────────┬────────────────┘
           │          │              │
    ┌──────▼──┐ ┌────▼────┐ ┌──────▼──────────┐
    │SlotPool │ │GateLookup│ │PricingCalculator│
    └─────────┘ └──────────┘ │  (Strategy)     │
          │                   └─────────────────┘
    ┌─────▼──────────┐
    │  ParkingSlots  │        ┌──────────────────────┐
    └────────────────┘        │SlotAssignmentStrategy│
                              │  (Strategy)          │
                              └──────────────────────┘

    Vehicle ──┐
              ├──► ParkingTicket ──┐
    EntryGate ┘                    ├──► Bill
                                   │
                                   └──► ParkingLotStatus
```

---

## ✅ Verification Checklist

- [x] Three parking slot types (SMALL, MEDIUM, LARGE) implemented
- [x] Configurable hourly rates per slot type
- [x] Parking entry: vehicle details + slot choice + ticket generation
- [x] Parking exit: bill calculation + charge based on slot type
- [x] Multiple entry gates with linear distance calculation
- [x] Fallback hierarchy: smaller vehicles use larger slots if needed
- [x] Billing based on allocated slot type (not vehicle type)
- [x] Real-time status reporting (available/occupied by type)
- [x] No external dependencies (pure TypeScript)
- [x] SOLID principles applied throughout
- [x] Gang of Four patterns used appropriately
- [x] Interview-level design (no over-engineering)
- [x] Comprehensive documentation

---

## 📚 Resources

- **Design Patterns**: Gang of Four patterns applied contextually
- **SOLID Principles**: All five principles enforced via TypeScript type system
- **Clean Code**: Short classes, focused responsibilities, explicit naming

---

**Built with ❤️ for interview-level low-level system design**
