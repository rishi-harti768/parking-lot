/**
 * src/models/EntryGate.ts
 *
 * Represents an entry gate to the parking lot.
 * Immutable value object with position for distance calculations.
 *
 * Design: Value Object (immutable, identified by ID)
 * SRP: Holds gate location data
 */

import { EntryGateInfo } from "../types/index.js";

export class EntryGate {
	readonly gateId: string;
	readonly position: number;

	/**
	 * Create a new EntryGate instance.
	 *
	 * @param gateId Unique identifier for this gate
	 * @param position Linear position on the coordinate system
	 *                 (for nearest-gate calculation)
	 */
	constructor(gateId: string, position: number) {
		if (!gateId?.trim()) {
			throw new Error("Gate ID cannot be empty");
		}
		if (position < 0) {
			throw new Error("Gate position cannot be negative");
		}

		this.gateId = gateId;
		this.position = position;
	}

	/**
	 * Export gate as info object
	 */
	toInfo(): EntryGateInfo {
		return {
			gateId: this.gateId,
			position: this.position,
		};
	}

	/**
	 * Calculate linear distance from this gate to a slot position.
	 * Used for "nearest slot" logic.
	 */
	distanceTo(slotPosition: number): number {
		return Math.abs(this.position - slotPosition);
	}

	toString(): string {
		return `EntryGate(${this.gateId}, position=${this.position})`;
	}
}
