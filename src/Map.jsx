// Enhanced Map component with better tile layers
import { Loader2, Navigation } from "lucide-react";
const Map = ({ 
    mapRef, 
    isLoading, 
    apiError, 
    isSelectingPickup, 
    onReset, 
    onHide, 
    onRetry,
    onTileLayerChange,
    onGetCurrentLocation,
    isGettingLocation 
}) => (
    <div className="bg-white rounded-2xl p-4 mb-1 shadow-lg border border-gray-200">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-800">
                {isSelectingPickup ? " pickup location" : "drop location"}
            </h3>
            <div className="flex gap-2">
                <button
                    onClick={() => onGetCurrentLocation(isSelectingPickup ? 'pickup' : 'drop')}
                    disabled={isGettingLocation}
                    className="flex items-center gap-2 px-3 py-2 bg-gray-100 cursor-pointer hover:bg-gray-200 rounded-full  text-gray-700 transition-colors text-sm"
                    title="Use my current location"
                >
                    <span className="hidden sm:inline">My Location</span>
                </button>
                <select 
                    onChange={(e) => onTileLayerChange && onTileLayerChange(e.target.value)}
                    className="text-xs bg-gray-100 cursor-pointer hover:bg-gray-200 px-3 py-1 rounded-full text-gray-700 transition-colors"
                >
                    <option value="osm">Standard</option>
                    <option value="satellite">Satellite</option>
                    <option value="terrain">Terrain</option>
                </select>
                <button 
                    onClick={onReset}
                    className="text-sm bg-gray-100 cursor-pointer hover:bg-gray-200 px-3 py-1 rounded-full text-gray-600 transition-colors"
                >
                    Reset
                </button>
                <button 
                    onClick={onHide}
                    className="text-gray-500 cursor-pointer hover:text-gray-700 text-xl"
                >
                    ✕
                </button>
            </div>
        </div>
        
        <div className="relative">
            {isLoading && (
                <div className="absolute inset-0  flex items-center justify-center bg-gray-50 rounded-lg z-[1000]">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3"></div>
                        <p className="text-gray-600 font-medium">Loading Enhanced Map...</p>
                        <p className="text-gray-400 text-sm">Please wait</p>
                    </div>
                </div>
            )}
            
            {apiError && (
                <div className="absolute inset-0 flex items-center justify-center bg-red-50 rounded-lg z-[1000]">
                    <div className="text-center p-6">
                       
                        <p className="text-red-600 font-medium mb-2">Map failed to load</p>
                        <p className="text-sm text-red-500 mb-4">Check your internet connection</p>
                        <button 
                            onClick={onRetry}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                        >
                            Retry Loading
                        </button>
                    </div>
                </div>
            )}
            
            <div 
                ref={mapRef}
                className="w-full h-60 rounded-lg border border-gray-300"
                style={{ minHeight: '160px', cursor: 'crosshair', userSelect: 'none' }}
            />
            
        </div>
    </div>
);
export default Map