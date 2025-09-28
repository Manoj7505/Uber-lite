import React, { useState } from "react";
import { LoadScript } from "@react-google-maps/api";
import Location from "./Location"; // Your LocationSelection component
import SelectOption from "./SelectOption";
import AddRider from "./AddRider";
import { MapPin, RotateCcw, Plus, User, Phone, Lock, ChevronDown } from 'lucide-react'; 


const Pickup = () => {
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropLocation, setDropLocation] = useState("");
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState("For me");
  
  // ADD THESE MISSING STATES AND FUNCTIONS
  const [riders, setRiders] = useState([]); // Missing riders state

  const handleRiderAdded = (newRider) => { // Missing handleRiderAdded function
    setRiders(prev => [...prev, newRider]);
    setSelectedOption(newRider.name);
  };
 


  // 🔄 Swap Pickup & Drop
  const handleSwap = () => {
    const temp = pickupLocation;
    setPickupLocation(dropLocation);
    setDropLocation(temp);
  };

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
    setIsBottomSheetOpen(false);
  };

  return (
    <LoadScript googleMapsApiKey="AIzaSyCGCUr6nFhlJGM0CCt8N186FF6DEWjsqSA" libraries={["places"]}>
      <div className="min-h-screen bg-gray-50 relative">

        {/* Main Content */}
        <div className="p-5 max-w-xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-0">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold ml-5"> PickUp & Drop</h1>
            </div>

            {/* For me dropdown trigger */}
            <button
              onClick={() => setIsBottomSheetOpen(true)}
              className="flex items-center cursor-pointer space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
            >
              <span className="text-gray-700 font-medium">{selectedOption}</span>
              <ChevronDown className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          <Location
            pickupLocation={pickupLocation}
            setPickupLocation={setPickupLocation}
            dropLocation={dropLocation}
            setDropLocation={setDropLocation}
          />

          {/* 🔄 Swap Button
          <button
            onClick={handleSwap}
            className="mt-0 px-4 py-2 ml-5 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors duration-200"
            disabled={!pickupLocation || !dropLocation}
          >
            Swap Pickup & Drop
          </button> */}
        </div>

        {/* Background Overlay */}
        {isBottomSheetOpen && (
          <div
            className="fixed inset-0  bg-opacity-30 z-40"
            onClick={() => setIsBottomSheetOpen(false)}
          />
        )}

        {/* Bottom Sheet Modal */}
        <div className={`fixed bottom-0 left-125 right-125 bg-white rounded-t-3xl shadow-2xl z-[1000] transform transition-transform duration-300 max-h-[80vh] overflow-y-auto ${
          isBottomSheetOpen ? 'translate-y-0' : 'translate-y-full'
        }`}>
          {/* Handle bar */}
          <div className="flex justify-center py-3 border-b border-gray-100">
            <div className="w-10 h-1 bg-gray-300 rounded-full"></div>
          </div>

          {/* Content */}
          <div className="px-6 py-4">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Booking ride for</h2>

            <SelectOption 
              selectedOption={selectedOption}
              onOptionSelect={handleOptionSelect}
              riders={riders}
            />
            
            <AddRider 
              onRiderAdded={handleRiderAdded}
              riders={riders}
            />
              
            {/* Done Button */}
            <button
              onClick={() => setIsBottomSheetOpen(false)}
              className="w-full cursor-pointer bg-yellow-500 hover:bg-yellow-600 text-black font-semibold py-4 rounded-xl transition-colors duration-200 mt-6"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </LoadScript>
  );
};

export default Pickup;