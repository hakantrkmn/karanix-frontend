export interface Pax {
    _id: string;
    name: string;
    phone?: string;
    seat_no?: string;
    status: string;
    pickup_point?: {
        lat: number;
        lng: number;
        address: string;
    };
    reservation_id?: string;
    notes?: string;
    paxName?: string; // For MapComponent compatibility
}

export interface Operation {
    _id: string;
    code?: string;
    tour_name: string;
    status: string;
    checked_in_count: number;
    total_pax: number;
    date?: string;
    start_time: string;
    route?: Array<{ lat: number; lng: number }> | string; // Polylines veya coordinate array
    pax?: Pax[];
    vehicle_id?: string;
    driver_id?: string;
    guide_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface Location {
    _id?: string;
    name?: string;
    coordinates?: { lat: number; lng: number };
    lat?: number;
    lng?: number;
    address?: string;
    paxName?: string;
    operationId?: string;
}

export interface Vehicle {
    vehicle_id?: string;
    vehicleId?: string;
    location?: { lat: number; lng: number };
    lat?: number;
    lng?: number;
    heading?: number;
    speed?: number;
}

export interface VehiclePosition {
    lat: number;
    lng: number;
    heading?: number;
    speed?: number;
}

export interface PaxUpdateData {
    type: string;
    pax: Pax;
    checked_in_count?: number;
}

export interface VehiclePositionData {
    vehicle_id: string;
    lat: number;
    lng: number;
    heading?: number;
    speed?: number;
}

export interface Notification {
    _id: string;
    message: string;
    type: string;
    read: boolean;
    createdAt: string;
}

export interface OperationUpdateData {
    type: string;
    operationId?: string;
    status?: string;
}

export interface PickupPoint {
    lat: number;
    lng: number;
    address: string;
    paxName: string;
    operationId?: string;
}
