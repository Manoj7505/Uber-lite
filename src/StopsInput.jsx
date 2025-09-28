import React, { useState } from "react";

// Fixed StopsInput Component
const StopsInput = ({ 
  stops, 
  onAddStop, 
  onStopChange, 
  onDeleteStop, 
  onStopSearch,
  isGeocodingStops = []
}) => {
  return (
    <div className="stops-container mb-4">
      {stops.map((stop, index) => (
        <div key={index} className="location-input flex items-center gap-2 mb-2">
          <label className="w-20 text-sm font-medium text-gray-700">Stop {index + 1}</label>
          <div className="flex-1 flex items-center gap-2">
            <input
              type="text"
              placeholder={`Enter stop ${index + 1}`}
              value={stop.text || ""}
              onChange={(e) => onStopChange(index, e.target.value)}
              className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={() => onStopSearch(index)}
              disabled={!stop.text?.trim() || isGeocodingStops[index]}
              className="px-3 py-2 bg-green-500 text-white text-sm rounded-md hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isGeocodingStops[index] ? "..." : "Search"}
            </button>
          </div>
          <button
            onClick={() => onDeleteStop(index)}
            className="px-3 py-1 bg-white text-black border border-gray-300 rounded-md hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors"
          >
            ✕
          </button>
        </div>
      ))}

      <button
        onClick={onAddStop}
        className="mt-2 p-2 bg-gray-100 text-black rounded-md hover:bg-gray-300 cursor-pointer transition-colors"
      >
         Add Stop
      </button>
    </div>
  );
};
export default StopsInput
