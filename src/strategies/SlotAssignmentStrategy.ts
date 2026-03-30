/**
 * src/strategies/SlotAssignmentStrategy.ts
 *
 * Concrete implementation of slot assignment strategy.
 * Finds the nearest available parking slot compatible with a vehicle type.
 *
 * Design: Strategy pattern
 * - Interface: SlotAssignmentStrategy (in interfaces/index.ts)
 * - Concrete: NearestSlotAssignmentStrategy (this file)
 *
 * OCP: New assignment algorithms can implement the interface without
 * modifying existing code. Examples: ML-based, occupancy-balancing, etc.
 *
 * Algorithm: Nearest Compatible Slot
 * 1. Determine which slot types the vehicle can use (fallback hierarchy)
 * 2. Filter available slots to only compatible types
 * 3. Find the slot with minimum distance from entry gate
 * 4. Return slot if found, null otherwise
 *
 * Fallback Hierarchy (smaller vehicles can use larger slots):
 * - TWO_WHEELER: SMALL → MEDIUM → LARGE
 * - CAR: MEDIUM → LARGE
 * - BUS: LARGE (only)
 */

import { SlotAssignmentStrategy } from "../interfaces/index.js";
import { SlotType, VehicleType } from "../types/index.js";

export class NearestSlotAssignmentStrategy implements SlotAssignmentStrategy {
	/**
	 * Get the compatible slot types for a vehicle type.
	 *
	 * Uses fallback hierarchy: smaller vehicles can park in larger slots.
	 *
	 * @param vehicleType Type of vehicle
	 * @returns Array of compatible slot types in preference order
	 *          (prefer smallest available, fallback to larger)
	 */
	private getCompatibleSlotTypes(vehicleType: VehicleType): SlotType[] {
		switch (vehicleType) {
			case VehicleType.TWO_WHEELER:
				// 2-wheeler can use: SMALL, MEDIUM, LARGE
				return [SlotType.SMALL, SlotType.MEDIUM, SlotType.LARGE];

			case VehicleType.CAR:
				// Car can use: MEDIUM, LARGE
				return [SlotType.MEDIUM, SlotType.LARGE];

			case VehicleType.BUS:
				// Bus can only use: LARGE
				return [SlotType.LARGE];

			default: {
				// Type guard: should never reach here if VehicleType enum is exhaustive
				const _exhaustive: never = vehicleType;
				throw new Error(`Unknown vehicle type: ${_exhaustive}`);
			}
		}
	}

	/**
	 * Find the nearest available parking slot for a vehicle.
	 *
	 * @param vehicleType Type of vehicle needing parking
	 * @param entryGatePosition Position of the entry gate
	 * @param availableSlots Map of available slots: slotId → { type, position }
	 *
	 * @returns { slotId, slotType } if found, null if no compatible slot available
	 *
	 * Algorithm:
	 * 1. Get compatible slot types for this vehicle (e.g., CAR → [MEDIUM, LARGE])
	 * 2. For each compatible type (in preference order):
	 *    - Filter available slots of that type
	 *    - Find nearest: min(|slotPosition - gatePosition|)
	 *    - If found, return it immediately (first match = nearest in its type)
	 * 3. If no slot found in any compatible type, return null
	 */
	findNearestSlot(
		vehicleType: VehicleType,
		entryGatePosition: number,
		availableSlots: Map<string, { type: SlotType; position: number }>,
	): { slotId: string; slotType: SlotType } | null {
		const compatibleTypes = this.getCompatibleSlotTypes(vehicleType);

		// For each compatible slot type (in preference order)
		for (const slotType of compatibleTypes) {
			let nearestSlot: { slotId: string; distance: number } | null = null;
			let nearestDistance = Infinity;

			// Search through all available slots for this type
			for (const [slotId, slot] of availableSlots.entries()) {
				if (slot.type !== slotType) {
					continue; // Skip slots of different types
				}

				// Calculate distance from entry gate to this slot
				const distance = Math.abs(slot.position - entryGatePosition);

				// Keep track of nearest slot of this type
				if (distance < nearestDistance) {
					nearestDistance = distance;
					nearestSlot = { slotId, distance };
				}
			}

			// If we found a slot of this type, return it
			// (We prefer smaller slots, so return as soon as we find one)
			if (nearestSlot) {
				return {
					slotId: nearestSlot.slotId,
					slotType,
				};
			}
		}

		// No compatible slot found in any type
		return null;
	}

	toString(): string {
		return "NearestSlotAssignmentStrategy(linear distance, fallback hierarchy)";
	}
}
