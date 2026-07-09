import { ShoppingCart, MapPin, Receipt, CreditCard } from "lucide-react";

const STEP_CONFIG = [
  { id: 1, label: "Cart", icon: ShoppingCart },
  { id: 2, label: "Address", icon: MapPin },
  { id: 3, label: "Summary", icon: Receipt },
  { id: 4, label: "Payment", icon: CreditCard },
];

const StepIndicator = ({ currentStep }) => {
  const totalSteps = STEP_CONFIG.length;

  return (
    <div className="bg-white dark:bg-slate-800 p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex justify-between items-center relative overflow-hidden transition-colors">
      {/* Progress Bar Background */}
      <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 dark:bg-slate-700 transition-colors -z-10" />
      {/* Active Progress Bar */}
      <div
        className="absolute top-1/2 left-0 h-1 bg-green-500 transition-all duration-500 -z-10"
        style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
      />

      {STEP_CONFIG.map((step) => (
        <div key={step.id} className="flex flex-col items-center gap-2 bg-white dark:bg-slate-800 px-2 transition-colors">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${currentStep > step.id
                ? "bg-green-600 border-green-600 text-white shadow-lg shadow-green-200 dark:shadow-green-900/20"
                : currentStep === step.id
                  ? "bg-green-600 border-green-600 text-white shadow-lg shadow-green-200 dark:shadow-green-900/20 ring-4 ring-green-100 dark:ring-green-900/50"
                  : "bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600 text-gray-400 dark:text-slate-500"
              }`}
          >
            <step.icon size={18} />
          </div>
          <span
            className={`text-xs font-bold transition-colors ${currentStep >= step.id ? "text-green-800 dark:text-green-400" : "text-gray-400 dark:text-slate-500"
              }`}
          >
            {step.label}
          </span>
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;
