import { Link } from "react-router-dom";
import RegisterForm from "../components/auth/RegisterForm";
import GoogleLoginButton from "../components/auth/GoogleLoginButton";
import { Leaf, Star } from "lucide-react";

function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white dark:bg-slate-900 transition-colors duration-300">

      {/* LEFT PANEL - BRANDING (Modern Nature) */}
      <div className="w-full md:w-1/2 bg-[#044d29] text-white p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">

        {/* Background Texture/Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <Leaf size={400} className="absolute -right-20 -bottom-20 rotate-45 animate-float-slow" />
          <Leaf size={300} className="absolute -left-20 top-20 -rotate-12 animate-float-slower" />
        </div>

        {/* Logo Area */}
        <div className="z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Leaf size={20} className="text-green-300" />
          </div>
          <span className="font-bold text-xl tracking-wide">NUR<span className="font-extrabold">सरी</span></span>
        </div>

        {/* Center Content */}
        <div className="z-10 mt-12 mb-12">
          <h1 className="font-serif text-5xl md:text-7xl leading-tight mb-6 tracking-tight">
            Bring Nature <br />
            Home <span className="inline-block"><Leaf className="text-green-400 fill-current w-10 h-10 md:w-16 md:h-16 ml-2" /></span>
          </h1>

          <p className="text-green-100/80 text-lg max-w-md leading-relaxed">
            Discover beautiful plants for your home & garden. Join our community of plant lovers today.
          </p>
        </div>

        {/* Testimonial Card */}
        <div className="z-10 bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl max-w-md">
          <div className="flex gap-1 text-yellow-400 mb-3">
            {[1, 2, 3, 4, 5].map(i => <Star key={i} size={16} fill="currentColor" />)}
          </div>
          <p className="text-lg font-medium italic mb-4">"My living room finally feels alive. Best packaging ever!"</p>
          <div className="text-sm font-bold text-green-300">— Priya S.</div>
        </div>
      </div>

      {/* RIGHT PANEL - FORM (Clean White) */}
      <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center bg-white dark:bg-slate-900 relative transition-colors">

        <div className="max-w-md w-full mx-auto">
          {/* Top Toggle */}
          <div className="flex justify-end mb-8">
            <div className="bg-gray-100 dark:bg-slate-800 p-1 rounded-full inline-flex font-medium text-sm transition-colors">
              <Link to="/login" className="px-6 py-2 text-gray-500 dark:text-slate-400 hover:text-green-900 dark:hover:text-green-400 transition-colors">Log In</Link>
              <span className="px-6 py-2 bg-white dark:bg-slate-700 shadow-sm rounded-full text-green-900 dark:text-green-400">Sign Up</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="font-serif text-4xl mb-3 text-green-900 dark:text-green-400">Create Account</h2>
            <p className="text-gray-500 dark:text-slate-400">Start growing your collection today.</p>
          </div>

          <RegisterForm />

          <div className="mt-8 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">OR</span>
            </div>
          </div>

          <GoogleLoginButton text="Sign up with Google" />

          <p className="text-center mt-8 text-sm text-gray-500">
            Already have an account? <Link to="/login" className="font-semibold text-green-700 hover:underline">Log In</Link>
          </p>
        </div>

      </div>
    </div>
  );
}

export default RegisterPage;
