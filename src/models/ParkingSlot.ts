/**
 * src/models/ParkingSlot.ts
 *
 * Represents a single parking slot in the lot.
 *
 * Design: State object (occupancy status is mutable, controlled transitions)
 * Pattern: Implicit state machine (available ↔ occupied)
 * SRP: Holds slot state and position; no business logic
 *
 * Occupancy is mutable because the system needs to transition between:
 * - available (not occupied)
 * - occupied (vehicle parked)
 *
 * However, transitions are controlled: only park() marks occupied, only free() marks available.
 */

import { SlotType } from "../types/index.js";

export class ParkingSlot {
	readonly slotId: string;
	readonly slotType: SlotType;
	readonly position: number;

	private occupied: boolean = false;

	/**
	 * Create a new parking slot.
	 *
	 * @param slotId Unique slot identifier
	 * @param slotType Type of slot (SMALL, MEDIUM, LARGE)
	 * @param position Linear position for distance calculations
	 */
	constructor(slotId: string, slotType: SlotType, position: number) {
		if (!slotId?.trim()) {
			throw new Error("Slot ID cannot be empty");
		}
		if (position < 0) {
			throw new Error("Slot position cannot be negative");
		}

		this.slotId = slotId;
		this.slotType = slotType;
		this.position = position;
		this.occupied = false;
	}

	/**
	 * Check if this slot is currently available for parking.
	 */
	isAvailable(): boolean {
		return !this.occupied;
	}

	/**
	 * Check if this slot is currently occupied.
	 */
	isOccupied(): boolean {
		return this.occupied;
	}

	/**
	 * Mark this slot as occupied.
	 * Throws if already occupied (prevents double-booking).
	 */
	park(): void {
		if (this.occupied) {
			throw new Error(`Slot ${this.slotId} is already occupied`);
		}
		this.occupied = true;
	}

	/**
	 * Mark this slot as available.
	 * Throws if already available (prevents premature unparking).
	 */
	free(): void {
		if (!this.occupied) {
			throw new Error(`Slot ${this.slotId} is already available`);
		}
		this.occupied = false;
	}

	/**
	 * Calculate distance from a given position to this slot.
	 * Used for "nearest slot" logic.
	 */
	distanceFrom(position: number): number {
		return Math.abs(this.position - position);
	}

	toString(): string {
		const status = this.occupied ? "occupied" : "available";
		return `ParkingSlot(${this.slotId}, ${this.slotType}, pos=${this.position}, ${status})`;
	}
}
