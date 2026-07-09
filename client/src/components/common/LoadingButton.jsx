import { Loader2 } from 'lucide-react';

const LoadingButton = ({
  loading = false,
  disabled = false,
  children,
  className = '',
  variant = 'primary',
  type = 'button',
  onClick,
  ...props
}) => {
  const baseStyles = 'px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-green-700 text-white hover:bg-green-800 disabled:hover:bg-green-700',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 disabled:hover:bg-gray-200',
    outline: 'border-2 border-green-700 text-green-700 hover:bg-green-50 disabled:hover:bg-transparent',
    danger: 'bg-red-600 text-white hover:bg-red-700 disabled:hover:bg-red-600'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
      {children}
    </button>
  );
};

export default LoadingButton;
