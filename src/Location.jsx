import { useState, useEffect, useRef } from "react";
import ActionButtons from "./ActionButtons";
import LocationInput from './LocationInput';
import RouteInfoCard from './RouteInfoCard';
import Map from './Map';
import StopsInput from "./StopsInput";


const calculateStraightLineDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(1);
};

const calculateFare = (distanceString, vehicleType = 'auto') => {
    if (!distanceString) return null;
    const distanceValue = parseFloat(distanceString.replace(/[^0-9.]/g, ''));
    const rates = { bike: 25, auto: 12, cab: 25 };
    return isNaN(distanceValue) ? null : Math.round(distanceValue * (rates[vehicleType] || 12));
};

// Main component with current location feature
const LocationSelection = () => {
    const [pickupLocation, setPickupLocation] = useState("");
    const [dropLocation, setDropLocation] = useState("");
    const [distance, setDistance] = useState(null);
    const [duration, setDuration] = useState(null);
    const [fareAmount, setFareAmount] = useState(null);
    const [showMap, setShowMap] = useState(true);
    const [isSelectingPickup, setIsSelectingPickup] = useState(true);
    const [routeError, setRouteError] = useState(null);
    const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [apiError, setApiError] = useState(false);
    const [isGeocodingPickup, setIsGeocodingPickup] = useState(false);
    const [isGeocodingDrop, setIsGeocodingDrop] = useState(false);
    const [geocodeError, setGeocodeError] = useState(null);
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropCoords, setDropCoords] = useState(null);
    const [currentTileLayer, setCurrentTileLayer] = useState('osm');
    const [isGettingLocation, setIsGettingLocation] = useState(false);
    
    const mapRef = useRef(null);
    const leafletMapRef = useRef(null);
    const pickupMarkerRef = useRef(null);
    const dropMarkerRef = useRef(null);
    const routeLayerRef = useRef(null);
    const tileLayerRef = useRef(null);
    const currentLocationMarkerRef = useRef(null);
    const [stops, setStops] = useState([]);


    const handleStopSearch = async (stopText) => {
  return await geocodeLocation(stopText); // Use your existing geocoding function
};


    const handleAddStop = () => {
    setStops([...stops, ""]); // push empty stop
};


    // Enhanced tile layers with better POI visibility
    const tileLayers = {
        osm: {
            url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            attribution: '© OpenStreetMap contributors'
        },
        satellite: {
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            attribution: '© Esri'
        },
        terrain: {
            url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
            attribution: '© OpenTopoMap contributors'
        }
    };

    // Get current location function
    const getCurrentLocation = async (locationType) => {
        setIsGettingLocation(true);
        setGeocodeError(null);

        if (!navigator.geolocation) {
            setGeocodeError('Geolocation is not supported by this browser.');
            setIsGettingLocation(false);
            return;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
        };

        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, options);
            });

            const { latitude, longitude } = position.coords;
            
            // Get address for the current location
            const address = await reverseGeocode(latitude, longitude);
            
            if (locationType === 'pickup') {
                setPickupLocation(address);
                setPickupMarker(latitude, longitude);
                setIsSelectingPickup(false);
                clearRoute();
            } else {
                setDropLocation(address);
                setDropMarker(latitude, longitude);
                
                if (pickupMarkerRef.current) {
                    const pickup = pickupMarkerRef.current.getLatLng();
                    await calculateRoute(pickup.lat, pickup.lng, latitude, longitude);
                }
            }

            // Center map on current location
            if (leafletMapRef.current) {
                leafletMapRef.current.setView([latitude, longitude], 16);
                
                // Add a temporary marker for current location
                if (currentLocationMarkerRef.current) {
                    leafletMapRef.current.removeLayer(currentLocationMarkerRef.current);
                }
                
                const currentLocationIcon = window.L.divIcon({
                    className: 'current-location-marker',
                    html: '<div style="width: 20px; height: 20px; background: #3B82F6; border: 4px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(59,130,246,0.5); animation: pulse 2s infinite;"></div>',
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                });

                currentLocationMarkerRef.current = window.L.marker([latitude, longitude], { 
                    icon: currentLocationIcon 
                }).addTo(leafletMapRef.current);

                // Remove the current location marker after 3 seconds
                setTimeout(() => {
                    if (currentLocationMarkerRef.current && leafletMapRef.current) {
                        leafletMapRef.current.removeLayer(currentLocationMarkerRef.current);
                        currentLocationMarkerRef.current = null;
                    }
                }, 3000);
            }

        } catch (error) {
            let errorMessage = 'Unable to get your location. ';
            
            switch(error.code) {
                case 1: // PERMISSION_DENIED
                    errorMessage += 'Please allow location access and try again.';
                    break;
                case 2: // POSITION_UNAVAILABLE
                    errorMessage += 'Location information is unavailable.';
                    break;
                case 3: // TIMEOUT
                    errorMessage += 'Location request timed out. Please try again.';
                    break;
                default:
                    errorMessage += 'Please check your device settings and try again.';
            }
            
            setGeocodeError(errorMessage);
        } finally {
            setIsGettingLocation(false);
        }
    };

    // Improved geocoding with single reliable service
    const forwardGeocode = async (locationText) => {
        if (!locationText.trim()) return null;
        
        try {
            await new Promise(resolve => setTimeout(resolve, 300)); // Shorter delay
            
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationText)}&limit=1&addressdetails=1&countrycodes=in`;
            
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'LocationSelection/1.0'
                }
            });
            
            if (!response.ok) throw new Error('Geocoding failed');
            
            const data = await response.json();
            
            if (data && data.length > 0) {
                return {
                    lat: parseFloat(data[0].lat),
                    lng: parseFloat(data[0].lon),
                    display_name: data[0].display_name
                };
            }
            
            return null;
        } catch (error) {
            console.warn('Geocoding failed:', error.message);
            return null;
        }
    };

    // Enhanced map initialization
    const initializeMap = () => {
        if (!window.L || !mapRef.current || leafletMapRef.current) {
            setIsLoading(false);
            return;
        }

        try {
            mapRef.current.innerHTML = '';
            const map = window.L.map(mapRef.current, { 
                center: [13.0827, 80.2707], 
                zoom: 12,
                zoomControl: true,
                scrollWheelZoom: true
            });
            
            // Add initial tile layer
            const tileLayer = window.L.tileLayer(tileLayers[currentTileLayer].url, {
                attribution: tileLayers[currentTileLayer].attribution,
                maxZoom: 19
            }).addTo(map);
            
            tileLayerRef.current = tileLayer;
            leafletMapRef.current = map;
            
            map.on('click', handleMapClick);
            map.whenReady(() => {
                setIsLoading(false);
                setApiError(false);
            });

            // Add custom CSS for pulsing animation
            if (!document.getElementById('current-location-styles')) {
                const style = document.createElement('style');
                style.id = 'current-location-styles';
                style.textContent = `
                    @keyframes pulse {
                        0% { transform: scale(1); opacity: 1; }
                        50% { transform: scale(1.2); opacity: 0.7; }
                        100% { transform: scale(1); opacity: 1; }
                    }
                `;
                document.head.appendChild(style);
            }
        } catch (error) {
            console.error('Map initialization error:', error);
            setApiError(true);
            setIsLoading(false);
        }
    };

    // Handle tile layer change
    const handleTileLayerChange = (layerType) => {
        if (!leafletMapRef.current || !tileLayerRef.current) return;
        
        leafletMapRef.current.removeLayer(tileLayerRef.current);
        
        const newTileLayer = window.L.tileLayer(tileLayers[layerType].url, {
            attribution: tileLayers[layerType].attribution,
            maxZoom: 19
        }).addTo(leafletMapRef.current);
        
        tileLayerRef.current = newTileLayer;
        setCurrentTileLayer(layerType);
    };

    // Load Leaflet
    const loadLeaflet = () => {
        if (window.L) {
            initializeMap();
            return;
        }

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);

        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => setTimeout(initializeMap, 100);
        script.onerror = () => { 
            setApiError(true); 
            setIsLoading(false); 
        };
        document.head.appendChild(script);
    };

    useEffect(() => {
        if (showMap) {
            setIsLoading(true);
            setApiError(false);
            loadLeaflet();
        }
        
        return () => {
            if (leafletMapRef.current) {
                try { 
                    leafletMapRef.current.remove(); 
                } catch (e) {}
                leafletMapRef.current = null;
                tileLayerRef.current = null;
            }
        };
    }, [showMap]);

    // Enhanced marker creation
    const setPickupMarker = (lat, lng) => {
        if (!window.L || !leafletMapRef.current) return;
        
        if (pickupMarkerRef.current) {
            leafletMapRef.current.removeLayer(pickupMarkerRef.current);
        }

        const icon = window.L.divIcon({
            className: 'custom-pickup-marker',
            html: '<div style="width: 24px; height: 24px; background: linear-gradient(135deg, #10B981, #059669); border: 3px solid white; border-radius: 50%; box-shadow: 0 4px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: bold;">P</div>',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        pickupMarkerRef.current = window.L.marker([lat, lng], { icon }).addTo(leafletMapRef.current);
        setPickupCoords({ lat, lng });
    };

    const setDropMarker = (lat, lng) => {
        if (!window.L || !leafletMapRef.current) return;

        if (dropMarkerRef.current) {
            leafletMapRef.current.removeLayer(dropMarkerRef.current);
        }

        const icon = window.L.divIcon({
            className: 'custom-drop-marker',
            html: '<div style="width: 24px; height: 24px; background: linear-gradient(135deg, #F59E0B, #D97706); border: 3px solid white; border-radius: 50%; box-shadow: 0 4px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: bold;">D</div>',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        dropMarkerRef.current = window.L.marker([lat, lng], { icon }).addTo(leafletMapRef.current);
        setDropCoords({ lat, lng });
    };

    // Enhanced route calculation
    const calculateRoute = async (startLat, startLng, endLat, endLng) => {
        setIsCalculatingRoute(true);
        setRouteError(null);
        
        const dist = calculateStraightLineDistance(startLat, startLng, endLat, endLng);
        const time = Math.round(parseFloat(dist) * 2);
        
        setDistance(dist);
        setDuration(`${time} min`);
        setFareAmount(calculateFare(`${dist} km`));
        
        try {
            // Try OSRM routing service
            const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
            const response = await fetch(url);
            
            if (response.ok) {
                const data = await response.json();
                
                if (data.routes && data.routes.length > 0) {
                    const route = data.routes[0];
                    const routeDist = (route.distance / 1000).toFixed(1);
                    const routeTime = Math.round(route.duration / 60);
                    
                    setDistance(routeDist);
                    setDuration(`${routeTime} min`);
                    setFareAmount(calculateFare(`${routeDist} km`));

                    if (route.geometry && route.geometry.coordinates) {
                        const coords = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
                        drawRoute(coords);
                    }
                    
                    setIsCalculatingRoute(false);
                    return;
                }
            }
            
            setRouteError('Using approximate distance (detailed routing unavailable)');
        } catch (error) {
            setRouteError('Using approximate distance (routing service unavailable)');
        }
        
        setIsCalculatingRoute(false);
        drawStraightLine(startLat, startLng, endLat, endLng);
    };

    // Enhanced route drawing
    const drawRoute = (coordinates) => {
        if (!window.L || !leafletMapRef.current || !coordinates) return;

        clearRoute();

        try {
            const line = window.L.polyline(coordinates, { 
                color: '#4285F4', 
                weight: 5, 
                opacity: 0.8,
                dashArray: null
            });
            line.addTo(leafletMapRef.current);
            routeLayerRef.current = line;
            leafletMapRef.current.fitBounds(line.getBounds(), { padding: [30, 30] });
        } catch (error) {
            console.error('Error drawing route:', error);
            setRouteError('Error displaying route on map');
        }
    };

    const drawStraightLine = (startLat, startLng, endLat, endLng) => {
        if (!window.L || !leafletMapRef.current) return;

        clearRoute();

        try {
            const coords = [[startLat, startLng], [endLat, endLng]];
            const line = window.L.polyline(coords, { 
                color: '#F59E0B', 
                weight: 4, 
                opacity: 0.7, 
                dashArray: '15, 10' 
            });
            line.addTo(leafletMapRef.current);
            routeLayerRef.current = line;
            leafletMapRef.current.fitBounds(line.getBounds(), { padding: [30, 30] });
        } catch (error) {
            console.error('Error drawing straight line:', error);
        }
    };

    const clearRoute = () => {
        if (routeLayerRef.current && leafletMapRef.current) {
            try { 
                leafletMapRef.current.removeLayer(routeLayerRef.current); 
            } catch (e) {}
            routeLayerRef.current = null;
        }
    };

    // Enhanced reverse geocoding
    const reverseGeocode = async (lat, lng) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
            const response = await fetch(url, {
                headers: { 
                    'User-Agent': 'LocationSelection/1.0'
                }
            });
            
            if (!response.ok) throw new Error('Reverse geocoding failed');
            const data = await response.json();
            return data.display_name || `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        } catch (error) {
            return `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        }
    };

    // Handle map clicks
    const handleMapClick = async (event) => {
        const { lat, lng } = event.latlng;
        
        try {
            const address = await reverseGeocode(lat, lng);
            
            if (isSelectingPickup) {
                setPickupLocation(address);
                setPickupMarker(lat, lng);
                setIsSelectingPickup(false);
                clearRoute();
            } else {
                setDropLocation(address);
                setDropMarker(lat, lng);
                
                if (pickupMarkerRef.current) {
                    const pickup = pickupMarkerRef.current.getLatLng();
                    await calculateRoute(pickup.lat, pickup.lng, lat, lng);
                }
            }
        } catch (error) {
            const coordsAddress = `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
            
            if (isSelectingPickup) {
                setPickupLocation(coordsAddress);
                setPickupMarker(lat, lng);
                setIsSelectingPickup(false);
                clearRoute();
            } else {
                setDropLocation(coordsAddress);
                setDropMarker(lat, lng);
                
                if (pickupMarkerRef.current) {
                    const pickup = pickupMarkerRef.current.getLatLng();
                    await calculateRoute(pickup.lat, pickup.lng, lat, lng);
                }
            }
        }
    };

    // Handle search functions
    const handlePickupSearch = async () => {
        if (!pickupLocation.trim()) return;
        
        setIsGeocodingPickup(true);
        setGeocodeError(null);
        
        try {
            const result = await forwardGeocode(pickupLocation);
            
            if (result) {
                setPickupLocation(result.display_name);
                setPickupMarker(result.lat, result.lng);
                setIsSelectingPickup(false);
                clearRoute();
                
                if (leafletMapRef.current) {
                    leafletMapRef.current.setView([result.lat, result.lng], 15);
                }
                setGeocodeError(null);
            } else {
                setGeocodeError('Location not found. Try a more specific address or use the map.');
            }
        } catch (error) {
            setGeocodeError('Search failed. Please check your connection or try using the map.');
        } finally {
            setIsGeocodingPickup(false);
        }
    };

    const handleDropSearch = async () => {
        if (!dropLocation.trim()) return;
        
        setIsGeocodingDrop(true);
        setGeocodeError(null);
        
        try {
            const result = await forwardGeocode(dropLocation);
            
            if (result) {
                setDropLocation(result.display_name);
                setDropMarker(result.lat, result.lng);
                
                if (pickupMarkerRef.current) {
                    const pickup = pickupMarkerRef.current.getLatLng();
                    await calculateRoute(pickup.lat, pickup.lng, result.lat, result.lng);
                }
                
                if (leafletMapRef.current && pickupMarkerRef.current) {
                    const group = new window.L.featureGroup([pickupMarkerRef.current, dropMarkerRef.current]);
                    leafletMapRef.current.fitBounds(group.getBounds().pad(0.1));
                }
                setGeocodeError(null);
            } else {
                setGeocodeError('Location not found. Try a more specific address or use the map.');
            }
        } catch (error) {
            setGeocodeError('Search failed. Please check your connection or try using the map.');
        } finally {
            setIsGeocodingDrop(false);
        }
    };

    // Reset function
    const resetLocations = () => {
        setPickupLocation("");
        setDropLocation("");
        setPickupCoords(null);
        setDropCoords(null);
        setDistance(null);
        setDuration(null);
        setFareAmount(null);
        setRouteError(null);
        setGeocodeError(null);
        setIsSelectingPickup(true);

        if (!leafletMapRef.current) return;

        if (pickupMarkerRef.current) {
            leafletMapRef.current.removeLayer(pickupMarkerRef.current);
            pickupMarkerRef.current = null;
        }
        if (dropMarkerRef.current) {
            leafletMapRef.current.removeLayer(dropMarkerRef.current);
            dropMarkerRef.current = null;
        }
        if (currentLocationMarkerRef.current) {
            leafletMapRef.current.removeLayer(currentLocationMarkerRef.current);
            currentLocationMarkerRef.current = null;
        }
        clearRoute();
        leafletMapRef.current.setView([13.0827, 80.2707], 12);
    };

    // Retry route calculation
    const handleRetryRoute = () => {
        if (pickupMarkerRef.current && dropMarkerRef.current) {
            const pickup = pickupMarkerRef.current.getLatLng();
            const drop = dropMarkerRef.current.getLatLng();
            calculateRoute(pickup.lat, pickup.lng, drop.lat, drop.lng);
        }
    };

    // Input handlers
    const handlePickupInputChange = (e) => setPickupLocation(e.target.value);
    const handleDropInputChange = (e) => setDropLocation(e.target.value);
    const handlePickupClick = () => setIsSelectingPickup(true);
    const handleDropClick = () => setIsSelectingPickup(false);

    const handlePickupKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handlePickupSearch();
        }
    };

    const handleDropKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleDropSearch();
        }
    };

    const handleVehicleChange = (vehicleType, fare) => {
        setFareAmount(fare);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4">
            <div className="max-w-2xl mx-auto">
                

                <LocationInput
                    pickupLocation={pickupLocation}
                    dropLocation={dropLocation}
                    onPickupChange={handlePickupInputChange}
                    onDropChange={handleDropInputChange}
                    onPickupKeyPress={handlePickupKeyPress}
                    onDropKeyPress={handleDropKeyPress}
                    onPickupClick={handlePickupClick}
                    onDropClick={handleDropClick}
                    isCalculatingRoute={isCalculatingRoute}
                    isGeocodingPickup={isGeocodingPickup}
                    isGeocodingDrop={isGeocodingDrop}
                    geocodeError={geocodeError}
                    onPickupSearch={handlePickupSearch}
                    onDropSearch={handleDropSearch}
                    stops={stops}
  onStopsChange={setStops}
  onStopSearch={handleStopSearch}
                />

                {showMap && (
                    <Map 
                        mapRef={mapRef}
                        isLoading={isLoading}
                        apiError={apiError}
                        isSelectingPickup={isSelectingPickup}
                        onReset={resetLocations}
                        onHide={() => setShowMap(false)}
                        onRetry={() => {
                            setApiError(false);
                            setIsLoading(true);
                            loadLeaflet();
                        }}
                        onTileLayerChange={handleTileLayerChange}
                        onGetCurrentLocation={getCurrentLocation}
                        isGettingLocation={isGettingLocation}
                    />
                )}

                <RouteInfoCard
                    distance={distance}
                    duration={duration}
                    fareAmount={fareAmount}
                    routeError={routeError}
                    onRetryRoute={handleRetryRoute}
                    vehicleType=""
                    onVehicleChange={handleVehicleChange}
                />

                <ActionButtons
                    showMap={showMap}
                    onToggleMap={() => setShowMap(!showMap)}
                    onAddStop={handleAddStop}
                />
             

            </div>
        </div>
    );
};

export default LocationSelection;