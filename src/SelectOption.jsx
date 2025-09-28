import React from "react";

const SelectOption = ({ selectedOption, onOptionSelect, riders = [], onRiderDelete }) => {
  
  const handleDelete = (riderId, riderName, e) => {
    e.stopPropagation(); // Prevent selecting the option when clicking delete
    
    if (window.confirm(`Are you sure you want to delete ${riderName}?`)) {
      onRiderDelete(riderId);
      
      // If the deleted rider was selected, reset to "For me"
      if (selectedOption === riderName) {
        onOptionSelect("For me");
      }
    }
  };

  return (
    <div className="p-4 ">
      {/* For me Option */}
      <div
        className="flex mb-0 items-center justify-between py-4 border-b border-gray-100 cursor-pointer"
        onClick={() => onOptionSelect("For me")}
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <svg
              className="w-4 h-4 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <span className="text-gray-900 font-medium">For me</span>
        </div>
        <div
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
            selectedOption === "For me"
              ? "border-teal-500 bg-teal-500"
              : "border-gray-300"
          }`}
        >
          {selectedOption === "For me" && (
            <div className="w-3 h-3 bg-white rounded-full"></div>
          )}
        </div>
      </div>

      {/* For someone else Option */}
      <div
        className="flex mb-0 items-center justify-between py-4 border-b border-gray-100 cursor-pointer"
        onClick={() => onOptionSelect("For someone else")}
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <svg
              className="w-4 h-4 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <span className="text-gray-900 font-medium">For someone else</span>
        </div>
        <div
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
            selectedOption === "For someone else"
              ? "border-teal-500 bg-teal-500"
              : "border-gray-300"
          }`}
        >
          {selectedOption === "For someone else" && (
            <div className="w-3 h-3 bg-white rounded-full"></div>
          )}
        </div>
      </div>

      {/* Show all added riders with delete option */}
      {riders.map((rider) => (
        <div
          key={rider.id}
          className="flex mb-0 items-center justify-between py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => onOptionSelect(rider.name)}
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <svg
                className="w-4 h-4 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <span className="text-gray-900 font-medium">{rider.name}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Radio button */}
            <div
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                selectedOption === rider.name
                  ? "border-teal-500 bg-teal-500"
                  : "border-gray-300"
              }`}
            >
              {selectedOption === rider.name && (
                <div className="w-3 h-3 bg-white rounded-full"></div>
              )}
            </div>
            
            {/* Delete button */}
            <button
              onClick={(e) => handleDelete(rider.id, rider.name, e)}
              className="w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-colors"
              title={`Delete ${rider.name}`}
            >
              <svg
                className="w-4 h-4 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SelectOption;