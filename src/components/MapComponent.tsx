import { GoogleMap, useJsApiLoader, Polyline } from '@react-google-maps/api';
import { useState, useCallback, useMemo } from 'react';
import { Vehicle, Location, Operation } from '@/types';
import VehicleMarker from './VehicleMarker';
import PaxMarker from './PaxMarker';

const containerStyle = {
    width: '100%',
    height: '100%',
};

const center = {
    lat: 38.4237,
    lng: 27.1428,
};

const disperseLocations = (locations: Location[]) => {
    const dispersed: Location[] = [];
    const groups: Record<string, Location[]> = {};

    locations.forEach(loc => {
        const lat = loc.coordinates?.lat ?? loc.lat;
        const lng = loc.coordinates?.lng ?? loc.lng;
        
        if (lat === undefined || lng === undefined) return;
        
        const key = `${lat.toFixed(4)}-${lng.toFixed(4)}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(loc);
    });

    Object.values(groups).forEach(group => {
        if (group.length === 1) {
            const loc = group[0];
            dispersed.push({
                ...loc,
                coordinates: {
                    lat: loc.coordinates?.lat ?? loc.lat!,
                    lng: loc.coordinates?.lng ?? loc.lng!
                }
            });
        } else {
            const radius = 0.0003;
            const step = (2 * Math.PI) / group.length;
            
            group.forEach((loc, i) => {
                const angle = i * step;
                const baseLat = loc.coordinates?.lat ?? loc.lat!;
                const baseLng = loc.coordinates?.lng ?? loc.lng!;
                
                const newLat = baseLat + radius * Math.cos(angle);
                const newLng = baseLng + radius * Math.sin(angle);

                dispersed.push({
                    ...loc,
                    coordinates: { lat: newLat, lng: newLng },
                    lat: newLat,
                    lng: newLng
                });
            });
        }
    });

    return dispersed;
};

const OPERATION_COLORS = [
    '#FF0000',
    '#00FF00',
    '#0000FF',
    '#FFFF00',
    '#FF00FF',
    '#00FFFF',
    '#FFA500',
    '#800080',
    '#FFC0CB',
    '#A52A2A',
    '#808080',
    '#000080',
];

interface MapComponentProps {
    vehicles?: Vehicle[];
    locations?: Location[];
    vehiclePaths?: Record<string, { lat: number; lng: number }[]>;
    operations?: Operation[];
}

export default function MapComponent({ vehicles, locations, vehiclePaths, operations }: MapComponentProps) {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    });

    const [map, setMap] = useState<google.maps.Map | null>(null);

    const dispersedLocations = useMemo(() => disperseLocations(locations || []), [locations]);

    const onLoad = useCallback(function callback(mapInstance: google.maps.Map) {
        setMap(mapInstance);
    }, []);

    const onUnmount = useCallback(function callback() {
        setMap(null);
    }, []);


    if (!isLoaded) return <div>Loading Map...</div>;

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={10}
            onLoad={onLoad}
            onUnmount={onUnmount}
        >
            {vehicles?.map((vehicle, index) => {
                const vehicleId = vehicle.vehicle_id || vehicle.vehicleId;
                if (!vehicleId) return null;
                return <VehicleMarker key={vehicleId || `vehicle-${index}`} vehicle={vehicle} map={map} />;
            })}

            {dispersedLocations.map((loc, index) => {
                const operationId = loc.operationId;
                const operationIndex = operations?.findIndex(op => op._id === operationId) ?? -1;
                const colorIndex = operationIndex >= 0 ? operationIndex % OPERATION_COLORS.length : 0;
                const markerColor = OPERATION_COLORS[colorIndex];
                
                return (
                    <PaxMarker 
                        key={loc._id || loc.paxName || `loc-${index}`} 
                        location={loc} 
                        index={index}
                        color={markerColor}
                    />
                );
            })}

            {operations?.map((operation, opIndex) => {
                if (!operation.route) return null;
                
                let routePath: Array<{ lat: number; lng: number }> = [];
                const colorIndex = opIndex % OPERATION_COLORS.length;
                const routeColor = OPERATION_COLORS[colorIndex];
                
                if (typeof operation.route === 'string') {
                    try {
                        const parsed = JSON.parse(operation.route);
                        routePath = Array.isArray(parsed) ? parsed : [];
                    } catch {
                        console.warn(`Route string formatı desteklenmiyor, array formatında olmalı - Operation: ${operation._id}`);
                    }
                } else if (Array.isArray(operation.route)) {
                    routePath = operation.route;
                }

                if (routePath.length > 0) {
                    return (
                        <Polyline
                            key={`operation-route-${operation._id}`}
                            path={routePath}
                            options={{
                                strokeColor: routeColor,
                                strokeOpacity: 0.7,
                                strokeWeight: 4,
                                clickable: false,
                                draggable: false,
                                editable: false,
                                visible: true,
                                zIndex: 2,
                                icons: [{
                                    icon: {
                                        path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                                        scale: 3,
                                        strokeColor: routeColor,
                                        fillColor: routeColor,
                                    },
                                    offset: '50%',
                                    repeat: '100px'
                                }]
                            }}
                        />
                    );
                }
                return null;
            })}

            {vehiclePaths && Object.entries(vehiclePaths).map(([id, path]) => (
                <Polyline
                    key={`path-${id}`}
                    path={path}
                    options={{
                        strokeColor: "#FF0000",
                        strokeOpacity: 0.8,
                        strokeWeight: 3,
                        clickable: false,
                        draggable: false,
                        editable: false,
                        visible: true,
                        zIndex: 1
                    }}
                />
            ))}
        </GoogleMap>
    );
}

