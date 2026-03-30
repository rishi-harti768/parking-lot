/**
 * src/index.ts
 *
 * Public API of the parking lot system.
 * Exports all domain types, models, and the main ParkingLotManager.
 */

// Types and enums
export {
	VehicleType,
	SlotType,
	type VehicleDetails,
	type ParkingTicket,
	type Bill,
	type ParkingLotStatus,
	type ParkingLotConfig,
	type EntryGateInfo,
} from "./types/index.js";

// Interfaces (strategy contracts) - type-only exports
export type {
	PricingCalculator,
	SlotAssignmentStrategy,
} from "./interfaces/index.js";

// Domain models
export { Vehicle } from "./models/Vehicle.js";
export { EntryGate } from "./models/EntryGate.js";
export { ParkingSlot } from "./models/ParkingSlot.js";
export {
	ParkingTicketBuilder,
	ticketToString,
} from "./models/ParkingTicket.js";
export { BillBuilder, billToString } from "./models/Bill.js";

// Strategy implementations
export { StandardPricingCalculator } from "./strategies/PricingCalculator.js";
export { NearestSlotAssignmentStrategy } from "./strategies/SlotAssignmentStrategy.js";

// Managers (internal, but exported for potential extension)
export { SlotPool } from "./managers/SlotPool.js";
export { GateLookup } from "./managers/GateLookup.js";

// Main Facade
export { ParkingLotManager } from "./ParkingLotManager.js";
