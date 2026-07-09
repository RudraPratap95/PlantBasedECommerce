function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false,
  className = "",
}) {
  const baseClasses =
    "px-5 py-2 rounded-full font-semibold transition duration-200 focus:outline-none";

  const variants = {
    primary:
      "bg-green-700 text-white hover:bg-green-800",
    outline:
      "border-2 border-green-700 text-green-700 hover:bg-green-50",
    danger:
      "bg-red-600 text-white hover:bg-red-700",
    gray:
      "bg-gray-300 text-gray-700 cursor-not-allowed",
  };

  return (
    <button
      type={type}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`${baseClasses} ${disabled ? variants.gray : variants[variant]
        } ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;
