import { Sprout } from "lucide-react";

function MyGardenPreview() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">My Garden</h2>
      </div>

      <div className="bg-gray-50 dark:bg-slate-800/50 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl p-10 flex flex-col items-center justify-center text-center transition-colors">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <Sprout className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2 transition-colors">Your Garden is Empty</h3>
        <p className="text-gray-500 dark:text-slate-400 max-w-md mb-6 transition-colors">
          Start adding plants to your digital garden to track their growth and care schedule. Feature coming soon!
        </p>
        <button disabled className="bg-green-600/50 text-white px-6 py-2 rounded-lg font-medium cursor-not-allowed">
          Add Plant (Coming Soon)
        </button>
      </div>
    </div>
  );
}

export default MyGardenPreview;
