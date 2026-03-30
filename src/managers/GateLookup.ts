/**
 * src/managers/GateLookup.ts
 *
 * Manages entry gates to the parking lot.
 * Provides quick lookup of gate details by ID.
 *
 * Responsibilities:
 * - Store and index entry gates
 * - Retrieve gate by ID
 * - Validate gate exists (when processing parking entries)
 *
 * SRP: Only manages gate storage; no business logic
 * DRY: Centralizes gate lookups
 */

import { EntryGate } from "../models/EntryGate.js";

export class GateLookup {
	private gates: Map<string, EntryGate> = new Map();

	/**
	 * Create a gate lookup.
	 */
	constructor() {}

	/**
	 * Register an entry gate.
	 *
	 * @throws Error if gate ID already exists
	 */
	registerGate(gate: EntryGate): void {
		if (this.gates.has(gate.gateId)) {
			throw new Error(`Gate ${gate.gateId} already registered`);
		}
		this.gates.set(gate.gateId, gate);
	}

	/**
	 * Get a gate by ID.
	 *
	 * @returns EntryGate if found, null otherwise
	 */
	getGate(gateId: string): EntryGate | null {
		return this.gates.get(gateId) ?? null;
	}

	/**
	 * Check if a gate exists.
	 */
	hasGate(gateId: string): boolean {
		return this.gates.has(gateId);
	}

	/**
	 * Get all registered gates.
	 */
	getAllGates(): EntryGate[] {
		return Array.from(this.gates.values());
	}

	/**
	 * Get total number of gates.
	 */
	getGateCount(): number {
		return this.gates.size;
	}
}
