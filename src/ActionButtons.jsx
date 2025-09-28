// Action Buttons Component
const ActionButtons = ({ showMap, onToggleMap, }) => (
    <div className="flex gap-4">
        <button 
            onClick={onToggleMap}
            className="flex-1 hover:shadow-md transition-shadow  cursor-pointer bg-white rounded-full py-4 px-6 shadow-sm border border-gray-200 flex items-center justify-center  hover:bg-black hover:text-white transition-colors duration-200"
        >
            <div className=" flex items-center  justify-center mr-3">
                
            </div>
            <span className="   font-medium">
                {showMap ? 'Hide map' : 'Select on map'}
            </span>
        </button>
     
    </div>
);
export default ActionButtons


