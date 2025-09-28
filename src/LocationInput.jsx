import { useState } from "react";

const LocationInput = ({ 
  pickupLocation,
  dropLocation,
  onPickupChange,
  onDropChange,
  onPickupKeyPress,
  onDropKeyPress,
  onPickupClick,
  onDropClick,
  isCalculatingRoute,
  isGeocodingPickup,
  isGeocodingDrop,
  geocodeError,
  onPickupSearch,
  onDropSearch,
  // New props for stops
  stops = [],
  onStopsChange,
  onStopSearch
}) => {
  const [isGeocodingStops, setIsGeocodingStops] = useState([]);

  // // Add stop
  // const addStop = () => {
  //   const newStops = [...stops, { text: "", coordinates: null, address: "" }];
  //   onStopsChange(newStops);
  // };

  // // Change stop text
  // const handleStopChange = (index, value) => {
  //   const updatedStops = [...stops];
  //   updatedStops[index] = { ...updatedStops[index], text: value };
  //   onStopsChange(updatedStops);
  // };

  // // Delete stop
  // const deleteStop = (index) => {
  //   const updatedStops = stops.filter((_, i) => i !== index);
  //   onStopsChange(updatedStops);
    
  //   // Update geocoding states
  //   const newGeocodingStates = isGeocodingStops.filter((_, i) => i !== index);
  //   setIsGeocodingStops(newGeocodingStates);
  // };

  // // Search/geocode stop
  // const handleStopSearch = async (index) => {
  //   const stop = stops[index];
  //   if (!stop.text?.trim()) return;

  //   // Set loading state for this specific stop
  //   const newGeocodingStates = [...isGeocodingStops];
  //   newGeocodingStates[index] = true;
  //   setIsGeocodingStops(newGeocodingStates);

  //   try {
  //     // Call the geocoding function passed from parent
  //     const result = await onStopSearch(stop.text);
      
  //     if (result) {
  //       // Update the stop with coordinates
  //       const updatedStops = [...stops];
  //       updatedStops[index] = {
  //         text: stop.text,
  //         coordinates: result.coordinates,
  //         address: result.address || result.display_name
  //       };
  //       onStopsChange(updatedStops);
  //     }
  //   } catch (error) {
  //     console.error('Error geocoding stop:', error);
  //   } finally {
  //     // Clear loading state
  //     const newGeocodingStates = [...isGeocodingStops];
  //     newGeocodingStates[index] = false;
  //     setIsGeocodingStops(newGeocodingStates);
  //   }
  // };

  return (
    <div className="pickup-drop-container">
      {/* Error Display */}
      {geocodeError && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {geocodeError}
        </div>
      )}

      {/* Pickup */}
      <div className="location-input mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pickup Location
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            className="flex-1 mt-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter pickup location"
            value={pickupLocation || ""}
            onChange={onPickupChange}
            onKeyPress={onPickupKeyPress}
            onClick={onPickupClick}
            disabled={isCalculatingRoute}
          />
          <button
            onClick={onPickupSearch}
            disabled={!pickupLocation?.trim() || isGeocodingPickup || isCalculatingRoute}
            className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-md hover:bg-blue-600 disabled:bg-gray-300 hover:cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            {isGeocodingPickup ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {/* Stops */}
      {/* <StopsInput
        stops={stops}
        onAddStop={addStop}
        onStopChange={handleStopChange}
        onDeleteStop={deleteStop}
        onStopSearch={handleStopSearch}
        isGeocodingStops={isGeocodingStops}
      /> */}

      {/* Drop */}
      <div className="location-input mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Drop Location
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            className="flex-1 mt-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter drop location"
            value={dropLocation || ""}
            onChange={onDropChange}
            onKeyPress={onDropKeyPress}
            onClick={onDropClick}
            disabled={isCalculatingRoute}
          />
          <button
            onClick={onDropSearch}
            disabled={!dropLocation?.trim() || isGeocodingDrop || isCalculatingRoute}
            className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-md hover:cursor-pointer hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isGeocodingDrop ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {/* Stops Summary */}
      {stops.length > 0 && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Route Summary:</h4>
          <div className="text-xs text-gray-600 space-y-1">
            <div>• Pickup → {stops.map((stop, i) => `Stop ${i+1}`).join(' → ')} → Drop</div>
            <div>• Total stops: {stops.length}</div>
            <div>• Ready stops: {stops.filter(stop => stop.coordinates).length}/{stops.length}</div>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {isCalculatingRoute && (
        <div className="text-center py-2">
          <div className="inline-flex items-center text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            Calculating route with {stops.length} stops...
          </div>
        </div>
      )}
    </div>
  );
};
export default LocationInput