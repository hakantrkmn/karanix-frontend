import { useEffect, useRef } from 'react';
import { Vehicle, VehiclePosition } from '@/types';

interface VehicleMarkerProps {
    vehicle: Vehicle;
    map: google.maps.Map | null;
}

export default function VehicleMarker({ vehicle, map }: VehicleMarkerProps) {
    const markerRef = useRef<google.maps.Marker | null>(null);
    const positionRef = useRef<VehiclePosition | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    const vehicleId = vehicle.vehicle_id || vehicle.vehicleId;
    const lat = vehicle.location?.lat ?? vehicle.lat;
    const lng = vehicle.location?.lng ?? vehicle.lng;
    const heading = vehicle.heading;
    const speed = vehicle.speed;

    useEffect(() => {
        if (!map || !vehicleId || lat === undefined || lng === undefined) return;
        if (markerRef.current) return; // Marker already exists

        const initialPosition: VehiclePosition = {
            lat,
            lng,
            heading,
            speed,
        };

        const marker = new google.maps.Marker({
            position: initialPosition,
            map: map,
            icon: {
                path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                scale: 6,
                rotation: initialPosition.heading || 0,
                fillColor: "red",
                fillOpacity: 1,
                strokeWeight: 2,
            },
            label: {
                text: vehicleId,
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 'bold',
                className: 'vehicle-label'
            },
            title: `Vehicle ${vehicleId}`,
        });

        markerRef.current = marker;
        positionRef.current = initialPosition;
    }, [map, vehicleId]);

    useEffect(() => {
        if (!map || !markerRef.current || !vehicleId || lat === undefined || lng === undefined) return;
        if (!positionRef.current) return;

        const newPosition: VehiclePosition = {
            lat,
            lng,
            heading,
            speed,
        };

        const oldPos = positionRef.current;
        const distance = Math.sqrt(
            Math.pow(newPosition.lat - oldPos.lat, 2) + 
            Math.pow(newPosition.lng - oldPos.lng, 2)
        );

        if (distance < 0.00001) {
            if (newPosition.heading !== undefined && newPosition.heading !== oldPos.heading) {
                markerRef.current.setIcon({
                    path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                    scale: 6,
                    rotation: newPosition.heading,
                    fillColor: "red",
                    fillOpacity: 1,
                    strokeWeight: 2,
                });
            }
            return;
        }

        const startTime = Date.now();
        const duration = 1000;

        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const easeInOutCubic = (t: number) => {
                return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            };

            const easedProgress = easeInOutCubic(progress);

            const currentPos: VehiclePosition = {
                lat: oldPos.lat + (newPosition.lat - oldPos.lat) * easedProgress,
                lng: oldPos.lng + (newPosition.lng - oldPos.lng) * easedProgress,
                heading: newPosition.heading !== undefined
                    ? (oldPos.heading || 0) + (newPosition.heading - (oldPos.heading || 0)) * easedProgress
                    : oldPos.heading,
                speed: newPosition.speed,
            };

            markerRef.current!.setPosition(currentPos);
            if (currentPos.heading !== undefined) {
                markerRef.current!.setIcon({
                    path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                    scale: 6,
                    rotation: currentPos.heading,
                    fillColor: "red",
                    fillOpacity: 1,
                    strokeWeight: 2,
                });
            }

            if (progress < 1) {
                animationFrameRef.current = requestAnimationFrame(animate);
            } else {
                positionRef.current = newPosition;
                animationFrameRef.current = null;
            }
        };

        animationFrameRef.current = requestAnimationFrame(animate);
    }, [map, vehicleId, lat, lng, heading, speed]);

    useEffect(() => {
        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
                animationFrameRef.current = null;
            }
            if (markerRef.current) {
                markerRef.current.setMap(null);
                markerRef.current = null;
            }
            positionRef.current = null;
        };
    }, []);

    return null;
}

