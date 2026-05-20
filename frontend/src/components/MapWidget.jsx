import React, { useState, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, DirectionsRenderer, Marker } from '@react-google-maps/api';
import { Loader2 } from 'lucide-react';

const containerStyle = {
  width: '100%',
  height: '100%'
};

const center = {
  lat: 0,
  lng: 0
};

export default function MapWidget({ apiKey, source, destination, transportType }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey
  });

  const [directionsResponse, setDirectionsResponse] = useState(null);
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [geocodedCenter, setGeocodedCenter] = useState(null);

  useEffect(() => {
    if (!isLoaded || !destination) return;

    if (!source) {
       // if no source, just geocode destination and place a marker
       const geocoder = new window.google.maps.Geocoder();
       geocoder.geocode({ address: destination }, (results, status) => {
         if (status === 'OK' && results[0]) {
           setGeocodedCenter(results[0].geometry.location);
         }
       });
       return;
    }

    const directionsService = new window.google.maps.DirectionsService();

    let travelMode = window.google.maps.TravelMode.DRIVING;
    if (transportType) {
        const type = transportType.toLowerCase();
        if (type.includes('train') || type.includes('bus')) {
            travelMode = window.google.maps.TravelMode.TRANSIT;
        } else if (type.includes('flight')) {
            // DirectionsService doesn't route flights. Fallback to driving.
            travelMode = window.google.maps.TravelMode.DRIVING;
        } else if (type.includes('walk')) {
            travelMode = window.google.maps.TravelMode.WALKING;
        }
    }

    directionsService.route(
      {
        origin: source,
        destination: destination,
        travelMode: travelMode,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirectionsResponse(result);
          if (result.routes && result.routes.length > 0 && result.routes[0].legs && result.routes[0].legs.length > 0) {
              setDistance(result.routes[0].legs[0].distance.text);
              setDuration(result.routes[0].legs[0].duration.text);
          }
        } else {
          console.warn(`Routing failed: ${status}. Falling back to single destination marker.`);
          // If routing fails (e.g. continents apart for driving), fallback to geocoding destination
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ address: destination }, (results, status) => {
            if (status === 'OK' && results[0]) {
              setGeocodedCenter(results[0].geometry.location);
            }
          });
        }
      }
    );
  }, [isLoaded, source, destination, transportType]);

  if (loadError) {
      return (
          <div className="glass-panel rounded-3xl p-4 h-64 flex flex-col items-center justify-center">
              <span className="text-red-500 font-medium">Error loading maps</span>
          </div>
      );
  }

  if (!isLoaded) {
      return (
          <div className="glass-panel rounded-3xl p-4 h-64 flex flex-col items-center justify-center">
             <Loader2 className="w-8 h-8 text-primary animate-spin" />
             <span className="text-sm text-muted-foreground mt-2">Loading Map...</span>
          </div>
      );
  }

  return (
    <div className="relative w-full h-64 rounded-3xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={geocodedCenter || center}
        zoom={geocodedCenter ? 10 : 2}
        options={{
            disableDefaultUI: true,
            zoomControl: true,
        }}
      >
        {directionsResponse && (
          <DirectionsRenderer 
             directions={directionsResponse} 
             options={{
                 suppressMarkers: false,
                 polylineOptions: {
                     strokeColor: '#3b82f6',
                     strokeWeight: 4,
                     strokeOpacity: 0.8
                 }
             }}
          />
        )}
        {!directionsResponse && geocodedCenter && (
            <Marker position={geocodedCenter} />
        )}
      </GoogleMap>
      
      {distance && duration && (
          <div className="absolute bottom-4 left-4 right-4 bg-background/90 backdrop-blur-md rounded-xl p-3 flex justify-between items-center shadow-md border border-slate-200 dark:border-slate-700">
             <div>
                <p className="text-xs text-muted-foreground">Estimated Time</p>
                <p className="text-sm font-bold">{duration}</p>
             </div>
             <div className="text-right">
                <p className="text-xs text-muted-foreground">Distance</p>
                <p className="text-sm font-bold">{distance}</p>
             </div>
          </div>
      )}
    </div>
  );
}
