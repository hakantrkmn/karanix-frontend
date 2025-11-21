import { Marker } from '@react-google-maps/api';
import { Location } from '@/types';

interface PaxMarkerProps {
    location: Location;
    index: number;
    color?: string;
}

export default function PaxMarker({ location, index, color = '#4285F4' }: PaxMarkerProps) {
    const key = location._id || location.paxName || `loc-${index}`;
    const position = location.coordinates || { lat: location.lat ?? 0, lng: location.lng ?? 0 };
    const title = location.name || location.paxName || 'Location';
    const labelText = location.paxName || location.name || 'Pickup';

    if (position.lat === undefined || position.lng === undefined) return null;

    const markerIcon = {
        path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
        fillColor: color,
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
        scale: 2,
        anchor: new google.maps.Point(12, 22),
        labelOrigin: new google.maps.Point(12, -10)
    };

    return (
        <Marker
            key={key}
            position={{ lat: position.lat, lng: position.lng }}
            title={title}
            label={{
                text: labelText,
                color: '#000000',
                fontSize: '14px',
                fontWeight: 'bold',
                className: 'marker-label'
            }}
            icon={markerIcon}
            zIndex={100}
        />
    );
}

