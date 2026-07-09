import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useContext } from "react";
import AuthContext from "../../context/AuthContext";

function RegisterForm() {
  const { register, login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    name: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...formData, fullName: formData.name };
      delete payload.name;
      await register(payload);
      setSuccess(true);
      // Removed auto-login
    } catch (err) {
      setError(err.message || "Registration failed");
    }
  };

  if (success) {
    return (
      <div className="text-center p-6 bg-green-50 dark:bg-green-900/40 rounded-2xl border border-green-100 dark:border-green-800 transition-colors">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/60 mb-6 transition-colors">
          <svg className="h-8 w-8 text-green-600 dark:text-green-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-green-900 dark:text-green-300 mb-2 transition-colors">Check your email</h3>
        <p className="text-gray-600 dark:text-slate-300 mb-6 transition-colors">
          We've sent a verification link to <strong className="dark:text-white">{formData.email}</strong>.<br />
          Please click the link to verify your account.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="w-full bg-[#044d29] text-white py-3 rounded-xl font-medium hover:bg-green-900 transition-all"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm border border-red-100 dark:border-red-800 transition-colors">
          {error}
        </div>
      )}

      <div className="group">
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Full Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
        />
      </div>

      <div className="group">
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Username</label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
          className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
        />
      </div>

      <div className="group">
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Email Address</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
        />
      </div>

      <div className="group">
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Phone (Optional)</label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
        />
      </div>

      <div className="group">
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
        />
      </div>

      <button
        type="submit"
        className="mt-4 w-full bg-[#044d29] text-white py-3 rounded-xl font-medium hover:bg-green-900 transition-all duration-300 shadow-lg shadow-green-900/20 hover:shadow-xl hover:scale-[1.01]"
      >
        Sign Up
      </button>
    </form>
  );
}

export default RegisterForm;
