import  { useState } from "react";


const AddRider = ({ onRiderAdded, riders = [] }) => {
  const [showForm, setShowForm] = useState(false);
  const [riderData, setRiderData] = useState({
    name: "",
    number: "",
    password: ""
  });

  const handleInputChange = (field, value) => {
    // For phone number, only allow digits and limit to 10 characters
    if (field === 'number') {
      const digitsOnly = value.replace(/\D/g, ''); // Remove non-digits
      if (digitsOnly.length <= 10) {
        setRiderData(prev => ({ ...prev, [field]: digitsOnly }));
      }
    } else {
      setRiderData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (riderData.name.trim() === "") return;
    
    // Check if phone number is exactly 10 digits
    if (riderData.number.length !== 10) {
      alert("Phone number must be exactly 10 digits");
      return;
    }

    // Pass rider data to parent
    onRiderAdded({
      id: Date.now(),
      name: riderData.name,
      number: riderData.number
    });

    // Reset form and close
    setRiderData({ name: "", number: "", password: "" });
    setShowForm(false);
  };

  const handleCancel = () => {
    setRiderData({ name: "", number: "", password: "" });
    setShowForm(false);
  };

  if (showForm) {
    return (
      <div className="mt-4 p-4 border border-gray-200 rounded-xl bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Rider</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <div className="relative">
              {/* User Icon SVG */}
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <input
                type="text"
                value={riderData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter full name"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number</label>
            <div className="relative">
              {/* Phone Icon SVG */}
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <input
                type="tel"
                value={riderData.number}
                onChange={(e) => handleInputChange('number', e.target.value)}
                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  riderData.number.length > 0 && riderData.number.length !== 10 
                    ? 'border-red-300 focus:ring-red-500' 
                    : 'border-gray-300'
                }`}
                placeholder="Enter 10-digit phone number"
                maxLength="10"
                pattern="[0-9]{10}"
                required
              />
            </div>
            {riderData.number.length > 0 && riderData.number.length !== 10 && (
              <p className="text-red-500 text-xs mt-1">Phone number must be exactly 10 digits</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              {/* Lock Icon SVG */}
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <input
                type="password"
                value={riderData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 py-2 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleFormSubmit}
              className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Save Rider
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Add New Rider Button */}
      <div
        className="flex items-center space-x-3 py-4 cursor-pointer hover:bg-gray-50 rounded-lg px-2 transition-colors"
        onClick={() => setShowForm(true)}
      >
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          {/* Plus Icon SVG */}
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <span className="text-blue-600 font-medium">Add new rider</span>
      </div>
    </div>
  );
};

export default AddRider;


