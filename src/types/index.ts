/**
 * src/types/index.ts
 *
 * Domain types, enums, and shared type definitions.
 * These are the contracts that define the entire system's shape.
 *
 * SRP: This file holds only type definitions; no business logic.
 * All types are immutable (readonly) to prevent accidental mutations.
 */

/**
 * Vehicle types supported by the parking lot.
 *
 * Fallback hierarchy:
 * - TWO_WHEELER: can park in SMALL, MEDIUM, or LARGE
 * - CAR: can park in MEDIUM or LARGE
 * - BUS: can park only in LARGE
 */
export enum VehicleType {
	TWO_WHEELER = "TWO_WHEELER",
	CAR = "CAR",
	BUS = "BUS",
}

/**
 * Parking slot types available in the lot.
 * Size hierarchy: SMALL < MEDIUM < LARGE
 */
export enum SlotType {
	SMALL = "SMALL",
	MEDIUM = "MEDIUM",
	LARGE = "LARGE",
}

/**
 * Vehicle details captured during parking entry.
 * Immutable data structure holding vehicle information.
 *
 * Design: Value Object (immutable domain data)
 */
export type VehicleDetails = Readonly<{
	licensePlate: string;
	vehicleType: VehicleType;
	ownerName: string;
}>;

/**
 * Entry gate details with position for distance calculation.
 * Immutable representation of a physical gate.
 *
 * Position: Linear coordinate for nearest-calculation (0 = leftmost, increases to right).
 *
 * Design: Value Object
 */
export type EntryGateInfo = Readonly<{
	gateId: string;
	position: number; // Position on linear coordinate system
}>;

/**
 * Parking ticket issued when a vehicle enters the lot.
 * Immutable record of the entry transaction.
 *
 * Contains all information needed to link vehicle to slot and calculate exit bill.
 *
 * Design: Value Object with temporal data
 */
export type ParkingTicket = Readonly<{
	ticketId: string;
	vehicleDetails: VehicleDetails;
	allocatedSlotId: string;
	allocatedSlotType: SlotType;
	entryTime: Date;
	entryGateId: string;
}>;

/**
 * Bill generated when a vehicle exits the parking lot.
 * Immutable record of the exit transaction and charges.
 *
 * Billing is based on:
 * - Duration: calculated from entry and exit times
 * - Allocated slot type (not vehicle type) — this is critical
 * - Hourly rate for that slot type
 *
 * Design: Value Object (immutable financial record)
 */
export type Bill = Readonly<{
	billId: string;
	ticketId: string;
	vehicleDetails: VehicleDetails;
	allocatedSlotType: SlotType;
	entryTime: Date;
	exitTime: Date;
	parkedDurationHours: number; // Rounded up to full hours
	hourlyRatePerType: number; // The rate charged for the allocated slot type
	totalAmount: number; // parkedDurationHours * hourlyRatePerType
}>;

/**
 * Availability status of the parking lot.
 * Returned by status() API.
 *
 * Tracks available and occupied slots for each type.
 */
export type ParkingLotStatus = Readonly<{
	bySlotType: Readonly<{
		[K in SlotType]: Readonly<{
			total: number;
			available: number;
			occupied: number;
		}>;
	}>;
}>;

/**
 * Configuration to initialize a parking lot.
 *
 * Allows flexible setup of lot capacity, pricing, and gates.
 * This supports different lot sizes and business policies.
 */
export type ParkingLotConfig = Readonly<{
	slotCapacity: Readonly<{
		[K in SlotType]: number;
	}>;
	hourlyRates: Readonly<{
		[K in SlotType]: number;
	}>;
	entryGates: readonly EntryGateInfo[];
}>;
