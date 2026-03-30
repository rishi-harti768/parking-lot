/**
 * src/models/Bill.ts
 *
 * Immutable bill generated when a vehicle exits the parking lot.
 * Contains all charges and financial details for the parking session.
 *
 * Design: Value Object (immutable, identified by billId)
 * SRP: Represents exit transaction; no business logic
 *
 * Key insight: Bill is based on ALLOCATED SLOT TYPE, not vehicle type.
 * If a 2-wheeler parks in a medium slot, charges use medium slot rates.
 */

import { Bill, SlotType, VehicleDetails } from "../types/index.js";

/**
 * Builder for creating bills.
 * Pattern: Builder — used for immutable objects with multiple fields
 */
export class BillBuilder {
	private _billId?: string;
	private _ticketId?: string;
	private _vehicleDetails?: VehicleDetails;
	private _allocatedSlotType?: SlotType;
	private _entryTime?: Date;
	private _exitTime?: Date;
	private _parkedDurationHours?: number;
	private _hourlyRatePerType?: number;

	withBillId(billId: string): this {
		this._billId = billId;
		return this;
	}

	withTicketId(ticketId: string): this {
		this._ticketId = ticketId;
		return this;
	}

	withVehicleDetails(details: VehicleDetails): this {
		this._vehicleDetails = details;
		return this;
	}

	withAllocatedSlotType(slotType: SlotType): this {
		this._allocatedSlotType = slotType;
		return this;
	}

	withEntryTime(time: Date): this {
		this._entryTime = time;
		return this;
	}

	withExitTime(time: Date): this {
		this._exitTime = time;
		return this;
	}

	withParkedDurationHours(hours: number): this {
		this._parkedDurationHours = hours;
		return this;
	}

	withHourlyRatePerType(rate: number): this {
		this._hourlyRatePerType = rate;
		return this;
	}

	build(): Bill {
		if (!this._billId) throw new Error("Bill ID is required");
		if (!this._ticketId) throw new Error("Ticket ID is required");
		if (!this._vehicleDetails) throw new Error("Vehicle details are required");
		if (!this._allocatedSlotType)
			throw new Error("Allocated slot type is required");
		if (!this._entryTime) throw new Error("Entry time is required");
		if (!this._exitTime) throw new Error("Exit time is required");
		if (this._parkedDurationHours === undefined)
			throw new Error("Parked duration is required");
		if (this._hourlyRatePerType === undefined)
			throw new Error("Hourly rate is required");

		const totalAmount = this._parkedDurationHours * this._hourlyRatePerType;

		return {
			billId: this._billId,
			ticketId: this._ticketId,
			vehicleDetails: this._vehicleDetails,
			allocatedSlotType: this._allocatedSlotType,
			entryTime: this._entryTime,
			exitTime: this._exitTime,
			parkedDurationHours: this._parkedDurationHours,
			hourlyRatePerType: this._hourlyRatePerType,
			totalAmount,
		};
	}
}

/**
 * Helper to format bill as human-readable string.
 */
export function billToString(bill: Bill): string {
	return (
		`Bill(${bill.billId}, ticketId=${bill.ticketId}, ` +
		`${bill.vehicleDetails.licensePlate}, ` +
		`slot=${bill.allocatedSlotType}, ` +
		`duration=${bill.parkedDurationHours}h, ` +
		`rate=$${bill.hourlyRatePerType}/h, ` +
		`total=$${bill.totalAmount})`
	);
}
