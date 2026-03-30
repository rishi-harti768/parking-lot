/**
 * src/models/Vehicle.ts
 *
 * Represents a vehicle entering the parking lot.
 * Immutable value object holding vehicle information.
 *
 * Design: Value Object (immutable domain data, no behavior beyond accessors)
 * SRP: Holds vehicle data; no business logic
 */

import { VehicleDetails, VehicleType } from "../types/index.js";

export class Vehicle {
	readonly licensePlate: string;
	readonly vehicleType: VehicleType;
	readonly ownerName: string;

	/**
	 * Create a new Vehicle instance.
	 * All fields are readonly to prevent accidental mutations.
	 */
	constructor(details: VehicleDetails) {
		if (!details.licensePlate?.trim()) {
			throw new Error("Vehicle license plate cannot be empty");
		}
		if (!details.ownerName?.trim()) {
			throw new Error("Vehicle owner name cannot be empty");
		}

		this.licensePlate = details.licensePlate;
		this.vehicleType = details.vehicleType;
		this.ownerName = details.ownerName;
	}

	/**
	 * Export vehicle as details object (for use in tickets, bills, etc.)
	 */
	toDetails(): VehicleDetails {
		return {
			licensePlate: this.licensePlate,
			vehicleType: this.vehicleType,
			ownerName: this.ownerName,
		};
	}

	/**
	 * Human-readable representation
	 */
	toString(): string {
		return `Vehicle(${this.vehicleType}, ${this.licensePlate}, ${this.ownerName})`;
	}
}
