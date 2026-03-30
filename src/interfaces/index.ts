/**
 * src/interfaces/index.ts
 *
 * Strategy interfaces that define extension points in the system.
 * These allow new behaviors (pricing models, slot assignment algorithms)
 * to be plugged in without modifying core code (OCP - Open/Closed Principle).
 *
 * SRP: Each interface has a single responsibility (pricing or assignment).
 * DIP: ParkingLotManager depends on these abstractions, not concrete classes.
 */

import { SlotType, VehicleType } from "../types/index.js";

/**
 * Strategy interface for calculating parking fees.
 *
 * Responsibility: Encapsulate pricing logic by slot type.
 *
 * Pattern: Strategy — Different pricing models can implement this.
 *
 * Example extensions:
 * - Dynamic pricing (peak vs. off-peak rates)
 * - Discount pricing (loyalty tiers)
 * - Subscription-based pricing
 *
 * ISP (Interface Segregation): This interface is narrow and focused.
 * Clients only depend on the pricing calculation they need.
 */
export interface PricingCalculator {
	/**
	 * Calculate total parking fee.
	 *
	 * @param slotType The type of slot where vehicle was parked
	 *        (billing is based on slot type, not vehicle type)
	 * @param entryTime When the vehicle entered
	 * @param exitTime When the vehicle exited
	 * @returns Total amount to be paid (in currency units)
	 *
	 * Duration is calculated as: Math.ceil((exitTime - entryTime) / 3600000)
	 * (1 hour = 3600000 ms; fractional hours round up to next full hour)
	 */
	calculateCharge(slotType: SlotType, entryTime: Date, exitTime: Date): number;

	/**
	 * Get hourly rate for a given slot type.
	 * Used for bill breakdown and transparency.
	 */
	getRate(slotType: SlotType): number;
}

/**
 * Strategy interface for assigning parking slots.
 *
 * Responsibility: Encapsulate slot assignment algorithm.
 *
 * Pattern: Strategy — Different assignment algorithms can implement this.
 *
 * Example extensions:
 * - ML-based prediction (likely exit time)
 * - Occupancy-balancing (spread usage across zones)
 * - Premium slot reservations
 *
 * ISP: Focused interface that only concerns slot assignment.
 */
export interface SlotAssignmentStrategy {
	/**
	 * Find the nearest available parking slot for a vehicle.
	 *
	 * Nearest is determined by:
	 * - LinearDistance = |slotPosition - gatePosition|
	 * - Smallest distance = nearest slot
	 *
	 * Vehicle can only park in compatible or larger slot types:
	 * - TWO_WHEELER: SMALL, MEDIUM, or LARGE
	 * - CAR: MEDIUM or LARGE
	 * - BUS: LARGE only
	 *
	 * @param vehicleType Type of vehicle needing a slot
	 * @param entryGatePosition Position of the entry gate
	 * @param availableSlots Map of available slots by type, keyed by slotId
	 *        Format: { slotId, { type, position, occupancyStatus } }
	 *
	 * @returns { slotId, slotType } if slot found, null if no compatible slot available
	 */
	findNearestSlot(
		vehicleType: VehicleType,
		entryGatePosition: number,
		availableSlots: Map<string, { type: SlotType; position: number }>,
	): { slotId: string; slotType: SlotType } | null;
}
