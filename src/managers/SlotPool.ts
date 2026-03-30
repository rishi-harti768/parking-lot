/**
 * src/managers/SlotPool.ts
 *
 * Manages all parking slots in the lot.
 * Centralizes slot creation, lookup, and occupancy tracking.
 *
 * Responsibilities:
 * - Create and initialize slots
 * - Track slot by ID for quick lookup
 * - Get available slots (for assignment strategy)
 * - Mark slots as occupied/available (for park/exit flow)
 * - Report lot status (available/occupied counts per type)
 *
 * SRP: Only manages slot collection; no business logic
 * DRY: Centralizes slot storage; accessed via this manager only
 */

import { ParkingSlot } from "../models/ParkingSlot.js";
import { SlotType, ParkingLotStatus } from "../types/index.js";

export class SlotPool {
	private slots: Map<string, ParkingSlot> = new Map();
	private slotsByType: Map<SlotType, ParkingSlot[]> = new Map();

	/**
	 * Create a slot pool for the parking lot.
	 */
	constructor() {
		// Initialize slot type collections
		for (const slotType of Object.values(SlotType)) {
			this.slotsByType.set(slotType, []);
		}
	}

	/**
	 * Add a parking slot to the pool.
	 * Called during lot initialization to populate slots.
	 *
	 * @throws Error if slot ID already exists (prevents duplication)
	 */
	addSlot(slot: ParkingSlot): void {
		if (this.slots.has(slot.slotId)) {
			throw new Error(`Slot ${slot.slotId} already exists in the pool`);
		}

		this.slots.set(slot.slotId, slot);

		// Also index by type for quick type-based lookups
		const slotsOfType = this.slotsByType.get(slot.slotType);
		if (slotsOfType) {
			slotsOfType.push(slot);
		}
	}

	/**
	 * Get a slot by ID.
	 *
	 * @returns The slot if found, null otherwise
	 */
	getSlot(slotId: string): ParkingSlot | null {
		return this.slots.get(slotId) ?? null;
	}

	/**
	 * Get all available slots as a map for the assignment strategy.
	 * Returns only slots that are currently available (not occupied).
	 *
	 * Format: { slotId: { type: SlotType, position: number } }
	 *
	 * This is used by SlotAssignmentStrategy.findNearestSlot() to:
	 * - Filter by type (e.g., only MEDIUM slots)
	 * - Calculate distance (position)
	 * - Select nearest
	 */
	getAvailableSlots(): Map<string, { type: SlotType; position: number }> {
		const available = new Map<string, { type: SlotType; position: number }>();

		for (const slot of this.slots.values()) {
			if (slot.isAvailable()) {
				available.set(slot.slotId, {
					type: slot.slotType,
					position: slot.position,
				});
			}
		}

		return available;
	}

	/**
	 * Get all slots of a specific type.
	 * Used for status reporting and administration.
	 */
	getSlotsByType(slotType: SlotType): ParkingSlot[] {
		return [...(this.slotsByType.get(slotType) ?? [])];
	}

	/**
	 * Get current availability statistics for the parking lot.
	 * Returns counts of available and occupied slots by type.
	 */
	getStatus(): ParkingLotStatus {
		const status: ParkingLotStatus["bySlotType"] = {
			[SlotType.SMALL]: { total: 0, available: 0, occupied: 0 },
			[SlotType.MEDIUM]: { total: 0, available: 0, occupied: 0 },
			[SlotType.LARGE]: { total: 0, available: 0, occupied: 0 },
		};

		for (const slot of this.slots.values()) {
			status[slot.slotType].total += 1;

			if (slot.isAvailable()) {
				status[slot.slotType].available += 1;
			} else {
				status[slot.slotType].occupied += 1;
			}
		}

		return { bySlotType: status };
	}

	/**
	 * Mark a slot as occupied.
	 * Called when a vehicle parks.
	 *
	 * @throws Error if slot not found or already occupied
	 */
	occupySlot(slotId: string): void {
		const slot = this.getSlot(slotId);
		if (!slot) {
			throw new Error(`Slot ${slotId} not found in pool`);
		}
		slot.park();
	}

	/**
	 * Mark a slot as available.
	 * Called when a vehicle exits.
	 *
	 * @throws Error if slot not found or already available
	 */
	releaseSlot(slotId: string): void {
		const slot = this.getSlot(slotId);
		if (!slot) {
			throw new Error(`Slot ${slotId} not found in pool`);
		}
		slot.free();
	}

	/**
	 * Get total number of slots in the lot.
	 */
	getTotalSlots(): number {
		return this.slots.size;
	}

	/**
	 * Get total number of occupied slots.
	 */
	getOccupiedCount(): number {
		let count = 0;
		for (const slot of this.slots.values()) {
			if (slot.isOccupied()) {
				count += 1;
			}
		}
		return count;
	}

	/**
	 * Get total number of available slots.
	 */
	getAvailableCount(): number {
		return this.getTotalSlots() - this.getOccupiedCount();
	}
}
