// Enhanced RouteInfoCard
import { useState,useEffect } from "react";
const RouteInfoCard = ({ 
    distance, 
    duration, 
    fareAmount,
    routeError, 
    onRetryRoute,
    vehicleType,
    onVehicleChange
}) => {
    const [selectedVehicle, setSelectedVehicle] = useState(vehicleType || '');
    const [calculatedFare, setCalculatedFare] = useState(fareAmount || 0);
    const [calculatedTime, setCalculatedTime] = useState(duration || "0 min");

    const fareRates = { 
        bike: 25,
        auto: 12, 
        cab: 25 
    };

    const speeds = { 
        bike: 45,
        auto: 35, 
        cab: 50 
    };

    useEffect(() => {
        if (distance && selectedVehicle) {
            const distanceValue = parseFloat(distance);
            const fare = Math.round(distanceValue * fareRates[selectedVehicle]) || 0;
            setCalculatedFare(fare);

            const speed = speeds[selectedVehicle];
            const timeInHours = distanceValue / speed;
            const timeInMinutes = Math.round(timeInHours * 60);
            const formattedTime = timeInMinutes >= 60
                ? `${Math.floor(timeInMinutes / 60)}h ${timeInMinutes % 60}m`
                : `${timeInMinutes}m`;
            setCalculatedTime(formattedTime);
            
            onVehicleChange && onVehicleChange(selectedVehicle, fare);
        }
    }, [distance, selectedVehicle]);
    

    if (!distance) return null;

    return (
        <div className="bg-white rounded-2xl p-4 mb-1 shadow-lg border border-gray-200">
            <h3 className="text-gray-700 text-lg font-semibold mb-4 flex items-center">
                 Vehicle & Route Information
            </h3>
            
            {/* Vehicle Selection */}
            <div className="grid grid-cols-3 gap-3 mb-3">
                {[
                    { type: "bike", icon: "", name: "Bike" },
                    { type: "auto", icon: "", name: "Auto" },
                    { type: "cab", icon: "", name: "Cab" }
                ].map(({ type, icon, name }) => (
                    <div
                        key={type}
                        className={`p-2 rounded-xl border text-center cursor-pointer transition-all duration-200 ${
                            selectedVehicle === type
                                ? type === "bike"
                                    ? "bg-green-100 border-green-500 shadow-md"
                                    : type === "auto"
                                    ? "bg-blue-100 border-blue-500 shadow-md"
                                    : "bg-amber-100 border-amber-500 shadow-md"
                                : "bg-gray-50 border-gray-300 hover:bg-gray-100"
                        }`}
                        onClick={() => setSelectedVehicle(type)}
                    >
                        <div className="text-2xl mb-2">{icon}</div>
                        <h4 className={`font-semibold ${
                            selectedVehicle === type
                                ? type === "bike"
                                    ? "text-green-700"
                                    : type === "auto"
                                    ? "text-blue-700"
                                    : "text-amber-700"
                                : "text-gray-700"
                        }`}>
                            {name}
                        </h4>
                        <p className="text-s  text-gray-500 mt-1">
                            ₹{fareRates[type]}/km
                        </p>
                    </div>
                ))}
            </div>
            
            {/* Route Information */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                    <div className="text-center">
                        <p className="text-green-600 text-sm uppercase tracking-wide font-medium mb-1">Distance</p>
                        <p className="text-green-800 text-xl font-bold">{distance} km</p>
                    </div>
                </div>
                
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                    <div className="text-center">
                        <p className="text-blue-600 text-sm uppercase tracking-wide font-medium mb-1">Time</p>
                        <p className="text-blue-800 text-xl font-bold">{calculatedTime}</p>
                    </div>
                </div>
                
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-200">
                    <div className="text-center">
                        <p className="text-amber-600 text-sm uppercase tracking-wide font-medium mb-1">Fare</p>
                        <p className="text-amber-800 text-xl font-bold">₹{calculatedFare}</p>
                    </div>
                </div>
            </div>
            
            {routeError && (
                <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200 flex items-center justify-between">
                    <div className="flex items-center">
                        <span className="text-yellow-600 mr-3 text-lg">⚠️</span>
                        <div>
                            <p className="text-yellow-700 text-sm font-medium">Route Notice</p>
                            <p className="text-yellow-600 text-xs mt-1">{routeError}</p>
                        </div>
                    </div>
                    <button 
                        onClick={onRetryRoute}
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-yellow-600 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            )}
        </div>
    );
};
export default RouteInfoCard




                      