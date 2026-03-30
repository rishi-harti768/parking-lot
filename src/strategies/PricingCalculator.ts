/**
 * src/strategies/PricingCalculator.ts
 *
 * Concrete implementation of pricing strategy.
 * Calculates parking charges based on slot type and duration.
 *
 * Design: Strategy pattern
 * - Interface: PricingCalculator (in interfaces/index.ts)
 * - Concrete: StandardPricingCalculator (this file)
 *
 * OCP: New pricing models (dynamic, tiered, etc.) can implement
 * the PricingCalculator interface without modifying this class.
 *
 * Key: Billing uses ALLOCATED SLOT TYPE, not vehicle type.
 * A 2-wheeler in a medium slot pays the medium slot rate.
 */

import { PricingCalculator } from "../interfaces/index.js";
import { SlotType } from "../types/index.js";

export class StandardPricingCalculator implements PricingCalculator {
	private readonly rates: Map<SlotType, number>;

	/**
	 * Create a pricing calculator with explicit rates for each slot type.
	 *
	 * @param rates Map of SlotType → hourly rate (in currency units)
	 *
	 * Example:
	 * new StandardPricingCalculator(
	 *   new Map([
	 *     [SlotType.SMALL, 10],    // $10/hour
	 *     [SlotType.MEDIUM, 15],   // $15/hour
	 *     [SlotType.LARGE, 25],    // $25/hour
	 *   ])
	 * )
	 */
	constructor(rates: Map<SlotType, number>) {
		if (rates.size === 0) {
			throw new Error("Pricing calculator must have rates for all slot types");
		}

		// Validate that all slot types have rates (DRY: centralized validation)
		for (const slotType of Object.values(SlotType)) {
			if (!rates.has(slotType)) {
				throw new Error(`Missing rate for slot type: ${slotType}`);
			}
		}

		this.rates = rates;
	}

	/**
	 * Calculate total parking charge.
	 *
	 * Duration calculation:
	 * - (exitTime - entryTime) / 3600000 ms = hours
	 * - Round UP to nearest full hour (Math.ceil)
	 * - Example: 1.2 hours → 2 hours
	 *
	 * Charge:
	 * - hourlyCharge = rate[slotType]
	 * - totalCharge = roundedHours × hourlyCharge
	 */
	calculateCharge(slotType: SlotType, entryTime: Date, exitTime: Date): number {
		if (entryTime >= exitTime) {
			throw new Error("Exit time must be after entry time");
		}

		// Calculate duration in hours
		const durationMs = exitTime.getTime() - entryTime.getTime();
		const durationHours = durationMs / (60 * 60 * 1000); // 1 hour = 3600000 ms

		// Round up to full hour (KISS: simple full-hour billing)
		const roundedHours = Math.ceil(durationHours);

		// Get rate for this slot type
		const rate = this.rates.get(slotType);
		if (rate === undefined) {
			throw new Error(`No rate configured for slot type: ${slotType}`);
		}

		// Calculate total charge
		return roundedHours * rate;
	}

	/**
	 * Get hourly rate for a specific slot type.
	 * Useful for displaying rates and bill breakdowns.
	 */
	getRate(slotType: SlotType): number {
		const rate = this.rates.get(slotType);
		if (rate === undefined) {
			throw new Error(`No rate configured for slot type: ${slotType}`);
		}
		return rate;
	}

	/**
	 * Update rate for a slot type (if rates need to be adjusted).
	 */
	setRate(slotType: SlotType, rate: number): void {
		if (rate < 0) {
			throw new Error("Rate cannot be negative");
		}
		this.rates.set(slotType, rate);
	}

	/**
	 * Human-readable representation.
	 */
	toString(): string {
		return `StandardPricingCalculator(${Array.from(this.rates.entries())
			.map(([type, rate]) => `${type}=$${rate}/h`)
			.join(", ")})`;
	}
}
