/**
 * src/ParkingLotManager.ts
 *
 * Main Facade for the parking lot system.
 *
 * Responsibilities:
 * - Initialize parking lot with configuration
 * - Orchestrate parking entry flow (park)
 * - Orchestrate parking exit flow (exit)
 * - Report lot status
 * - Manage all internal state and dependencies
 *
 * Pattern: Facade
 * - Hides: SlotPool, GateLookup, PricingCalculator, SlotAssignmentStrategy, ID generation
 * - Exposes: park(), exit(), status() — simple, focused API
 *
 * DIP: Depends on PricingCalculator and SlotAssignmentStrategy abstractions,
 * not concrete implementations. Easy to swap for new strategies.
 *
 * SRP: Orchestrates domain logic; does not implement it. Uses injected strategies.
 */

import {
	ParkingLotConfig,
	SlotType,
	VehicleDetails,
	ParkingTicket,
	Bill,
	ParkingLotStatus,
} from "./types/index.js";
import {
	PricingCalculator,
	SlotAssignmentStrategy,
} from "./interfaces/index.js";
import { Vehicle } from "./models/Vehicle.js";
import { EntryGate } from "./models/EntryGate.js";
import { ParkingSlot } from "./models/ParkingSlot.js";
import {
	ParkingTicketBuilder,
	ticketToString,
} from "./models/ParkingTicket.js";
import { BillBuilder, billToString } from "./models/Bill.js";
import { StandardPricingCalculator } from "./strategies/PricingCalculator.js";
import { NearestSlotAssignmentStrategy } from "./strategies/SlotAssignmentStrategy.js";
import { SlotPool } from "./managers/SlotPool.js";
import { GateLookup } from "./managers/GateLookup.js";

/**
 * Helper to generate unique IDs.
 * KISS: Simple timestamp + counter (not cryptographically unique, sufficient for interview)
 */
class IdGenerator {
	private counter = 0;

	generate(prefix: string): string {
		const timestamp = Date.now();
		const id = ++this.counter;
		return `${prefix}_${timestamp}_${id}`;
	}
}

export class ParkingLotManager {
	private slotPool: SlotPool;
	private gateLookup: GateLookup;
	private pricingCalculator: PricingCalculator;
	private assignmentStrategy: SlotAssignmentStrategy;
	private idGenerator: IdGenerator;
	private ticketRegistry: Map<string, ParkingTicket> = new Map();

	/**
	 * Create and initialize a parking lot.
	 *
	 * @param config Configuration with slots, pricing, and gates
	 *
	 * Example:
	 * ```
	 * new ParkingLotManager({
	 *   slotCapacity: {
	 *     [SlotType.SMALL]: 10,
	 *     [SlotType.MEDIUM]: 15,
	 *     [SlotType.LARGE]: 5,
	 *   },
	 *   hourlyRates: {
	 *     [SlotType.SMALL]: 10,
	 *     [SlotType.MEDIUM]: 15,
	 *     [SlotType.LARGE]: 25,
	 *   },
	 *   entryGates: [
	 *     { gateId: 'GATE_A', position: 0 },
	 *     { gateId: 'GATE_B', position: 50 },
	 *     { gateId: 'GATE_C', position: 100 },
	 *   ],
	 * })
	 * ```
	 */
	constructor(config: ParkingLotConfig) {
		this.slotPool = new SlotPool();
		this.gateLookup = new GateLookup();
		this.idGenerator = new IdGenerator();

		// Initialize pricing calculator from config
		const ratesMap = new Map<SlotType, number>();
		for (const slotType of Object.values(SlotType)) {
			ratesMap.set(slotType, config.hourlyRates[slotType]);
		}
		this.pricingCalculator = new StandardPricingCalculator(ratesMap);

		// Initialize assignment strategy
		this.assignmentStrategy = new NearestSlotAssignmentStrategy();

		// Create and register slots
		this.initializeSlots(config);

		// Register entry gates
		this.initializeGates(config);
	}

	/**
	 * Initialize parking slots based on configuration.
	 * Creates slots with sequential positions within each type.
	 *
	 * Slot positioning: Linear coordinate system
	 * - Type SMALL slots: positions 0, 1, 2, ...
	 * - Type MEDIUM slots: positions follow SMALL slots
	 * - Type LARGE slots: positions follow MEDIUM slots
	 *
	 * This ensures slots are spread across the lot for realistic distance calculations.
	 */
	private initializeSlots(config: ParkingLotConfig): void {
		let globalPosition = 0;

		// Create slots for each type
		for (const slotType of Object.values(SlotType)) {
			const count = config.slotCapacity[slotType];

			for (let i = 0; i < count; i++) {
				const slotId = `${slotType}_${i}`;
				const slot = new ParkingSlot(slotId, slotType, globalPosition + i);
				this.slotPool.addSlot(slot);
			}

			globalPosition += count;
		}
	}

	/**
	 * Initialize entry gates from configuration.
	 */
	private initializeGates(config: ParkingLotConfig): void {
		for (const gateInfo of config.entryGates) {
			const gate = new EntryGate(gateInfo.gateId, gateInfo.position);
			this.gateLookup.registerGate(gate);
		}
	}

	/**
	 * Park a vehicle in the lot.
	 *
	 * Flow:
	 * 1. Validate inputs (vehicle details, entry gate exists)
	 * 2. Find nearest available compatible slot using assignment strategy
	 * 3. If no slot available, throw error
	 * 4. Mark slot as occupied
	 * 5. Generate and return parking ticket
	 *
	 * @param vehicleDetails Details of the vehicle (license plate, type, owner name)
	 * @param entryTime When the vehicle entered the lot
	 * @param requestedSlotType The preferred slot type (hint for assignment logic)
	 * @param entryGateId ID of the entry gate used
	 *
	 * @returns ParkingTicket with all entry transaction details
	 *
	 * @throws Error if entry gate not found
	 * @throws Error if no compatible slot available
	 *
	 * Example:
	 * ```
	 * const ticket = parkingLot.park(
	 *   { licensePlate: 'ABC-123', vehicleType: VehicleType.CAR, ownerName: 'John' },
	 *   new Date(),
	 *   SlotType.MEDIUM,
	 *   'GATE_A'
	 * );
	 * ```
	 */
	park(
		vehicleDetails: VehicleDetails,
		entryTime: Date,
		requestedSlotType: SlotType,
		entryGateId: string,
	): ParkingTicket {
		// Validate entry gate exists
		const entryGate = this.gateLookup.getGate(entryGateId);
		if (!entryGate) {
			throw new Error(`Entry gate not found: ${entryGateId}`);
		}

		// Get available slots for assignment
		const availableSlots = this.slotPool.getAvailableSlots();

		// Use assignment strategy to find nearest compatible slot
		const assignment = this.assignmentStrategy.findNearestSlot(
			vehicleDetails.vehicleType,
			entryGate.position,
			availableSlots,
		);

		if (!assignment) {
			throw new Error(
				`No available ${vehicleDetails.vehicleType} slots in the parking lot`,
			);
		}

		// Mark the assigned slot as occupied
		this.slotPool.occupySlot(assignment.slotId);

		// Build parking ticket
		const ticket = new ParkingTicketBuilder()
			.withTicketId(this.idGenerator.generate("TKT"))
			.withVehicleDetails(vehicleDetails)
			.withAllocatedSlot(assignment.slotId, assignment.slotType)
			.withEntryTime(entryTime)
			.withEntryGateId(entryGateId)
			.build();

		// Store ticket for later exit processing
		this.ticketRegistry.set(ticket.ticketId, ticket);

		return ticket;
	}

	/**
	 * Process vehicle exit and calculate charges.
	 *
	 * Flow:
	 * 1. Validate ticket exists
	 * 2. Extract ticket from registry
	 * 3. Calculate parking duration (rounded up to full hours)
	 * 4. Use pricing calculator to determine charges
	 * 5. Mark slot as available
	 * 6. Generate bill
	 * 7. Return bill
	 *
	 * @param ticket The parking ticket from entry
	 * @param exitTime When the vehicle exited the lot
	 *
	 * @returns Bill with all exit transaction and charges
	 *
	 * @throws Error if ticket not found
	 * @throws Error if exit time is before entry time
	 *
	 * Example:
	 * ```
	 * const bill = parkingLot.exit(ticket, new Date());
	 * console.log(`You owe: $${bill.totalAmount}`);
	 * ```
	 */
	exit(parkingTicket: ParkingTicket, exitTime: Date): Bill {
		// Verify ticket exists in our registry
		const ticket = this.ticketRegistry.get(parkingTicket.ticketId);
		if (!ticket) {
			throw new Error(`Ticket not found: ${parkingTicket.ticketId}`);
		}

		// Validate exit time
		if (exitTime < parkingTicket.entryTime) {
			throw new Error("Exit time cannot be before entry time");
		}

		// Calculate charge
		const chargeAmount = this.pricingCalculator.calculateCharge(
			parkingTicket.allocatedSlotType,
			parkingTicket.entryTime,
			exitTime,
		);

		// Calculate duration for bill breakdown
		const durationMs = exitTime.getTime() - parkingTicket.entryTime.getTime();
		const durationHours = Math.ceil(durationMs / (60 * 60 * 1000));

		// Free the occupied slot
		this.slotPool.releaseSlot(parkingTicket.allocatedSlotId);

		// Build bill
		const bill = new BillBuilder()
			.withBillId(this.idGenerator.generate("BILL"))
			.withTicketId(parkingTicket.ticketId)
			.withVehicleDetails(parkingTicket.vehicleDetails)
			.withAllocatedSlotType(parkingTicket.allocatedSlotType)
			.withEntryTime(parkingTicket.entryTime)
			.withExitTime(exitTime)
			.withParkedDurationHours(durationHours)
			.withHourlyRatePerType(
				this.pricingCalculator.getRate(parkingTicket.allocatedSlotType),
			)
			.build();

		return bill;
	}

	/**
	 * Get current status of the parking lot.
	 *
	 * @returns Status with available/occupied counts per slot type
	 *
	 * Example:
	 * ```
	 * const status = parkingLot.status();
	 * console.log(status.bySlotType[SlotType.MEDIUM].available); // e.g., 8
	 * ```
	 */
	status(): ParkingLotStatus {
		return this.slotPool.getStatus();
	}

	/**
	 * Get detailed information about the parking lot.
	 * Used for debugging and admin purposes.
	 */
	getDetails(): {
		totalSlots: number;
		occupiedSlots: number;
		availableSlots: number;
		gates: number;
	} {
		return {
			totalSlots: this.slotPool.getTotalSlots(),
			occupiedSlots: this.slotPool.getOccupiedCount(),
			availableSlots: this.slotPool.getAvailableCount(),
			gates: this.gateLookup.getGateCount(),
		};
	}
}
