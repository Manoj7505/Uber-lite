import React, { useState } from "react";
import RouteInfoCard from "./RouteInfoCard";

const fareRates = { auto: 12, cab: 20, bus: 8 };

const RoutePage = () => {
  const [distance, setDistance] = useState("0"); // in km (string from API)
  const [duration, setDuration] = useState("0 min"); // from API
  const [vehicleType, setVehicleType] = useState(null);
  const [fareAmount, setFareAmount] = useState(0);

  const handleVehicleSelect = (type) => {
    setVehicleType(type);
    if (distance && parseFloat(distance) > 0) {
      setFareAmount(Math.round(parseFloat(distance) * fareRates[type]));
    } else {
      setFareAmount(0);
    }
  };

  return (
    <div>
      {/* ✅ Vehicle Selection */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {["auto", "cab", "bus"].map((type) => (
          <div
            key={type}
            onClick={() => handleVehicleSelect(type)}
            className={`p-4 rounded-xl border cursor-pointer text-center transition-all ${
              vehicleType === type
                ? "bg-blue-100 border-blue-400"
                : "bg-gray-50 border-gray-200"
            }`}
          >
            <h2 className="text-lg font-bold capitalize">{type}</h2>
            <p className="text-sm text-gray-500">
              Rate: ₹{fareRates[type]}/km
            </p>
          </div>
        ))}
      </div>

      {/* ✅ Route Info Card */}
      <RouteInfoCard
        distance={distance}
        duration={duration}
        fareAmount={fareAmount}
        vehicleType={vehicleType}
        routeError={null}
        onRetryRoute={() => console.log("Retry route")}
      />
    </div>
  );
};

export default RoutePage;
