/**
 * src/models/ParkingTicket.ts
 *
 * Immutable parking ticket issued when a vehicle enters the lot.
 * Contains all information needed to identify a parking session and calculate charges.
 *
 * Design: Value Object (immutable, identified by ticketId)
 * SRP: Represents entry transaction; no business logic
 */

import { ParkingTicket, SlotType, VehicleDetails } from "../types/index.js";

/**
 * Builder for creating parking tickets.
 * Pattern: Builder — used for immutable objects with multiple fields
 *
 * This builder ensures all required fields are set before creating the ticket.
 * Prevents partially-initialized tickets.
 */
export class ParkingTicketBuilder {
	private _ticketId?: string;
	private _vehicleDetails?: VehicleDetails;
	private _allocatedSlotId?: string;
	private _allocatedSlotType?: SlotType;
	private _entryTime?: Date;
	private _entryGateId?: string;

	withTicketId(ticketId: string): this {
		this._ticketId = ticketId;
		return this;
	}

	withVehicleDetails(details: VehicleDetails): this {
		this._vehicleDetails = details;
		return this;
	}

	withAllocatedSlot(slotId: string, slotType: SlotType): this {
		this._allocatedSlotId = slotId;
		this._allocatedSlotType = slotType;
		return this;
	}

	withEntryTime(time: Date): this {
		this._entryTime = time;
		return this;
	}

	withEntryGateId(gateId: string): this {
		this._entryGateId = gateId;
		return this;
	}

	build(): ParkingTicket {
		if (!this._ticketId) throw new Error("Ticket ID is required");
		if (!this._vehicleDetails) throw new Error("Vehicle details are required");
		if (!this._allocatedSlotId)
			throw new Error("Allocated slot ID is required");
		if (!this._allocatedSlotType)
			throw new Error("Allocated slot type is required");
		if (!this._entryTime) throw new Error("Entry time is required");
		if (!this._entryGateId) throw new Error("Entry gate ID is required");

		return {
			ticketId: this._ticketId,
			vehicleDetails: this._vehicleDetails,
			allocatedSlotId: this._allocatedSlotId,
			allocatedSlotType: this._allocatedSlotType,
			entryTime: this._entryTime,
			entryGateId: this._entryGateId,
		};
	}
}

/**
 * Helper to extract and display ticket information.
 */
export function ticketToString(ticket: ParkingTicket): string {
	return (
		`ParkingTicket(${ticket.ticketId}, slot=${ticket.allocatedSlotId}, ` +
		`${ticket.vehicleDetails.licensePlate}, ` +
		`entered=${ticket.entryTime.toISOString()})`
	);
}
