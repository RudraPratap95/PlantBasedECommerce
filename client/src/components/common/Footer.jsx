import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-green-950 dark:bg-slate-950 text-green-100 dark:text-slate-300 pt-12 pb-6 mt-16 transition-colors">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10">

        {/* BRAND */}
        <div>
          <h2 className="text-2xl font-bold mb-4">
            🌿 NUR<span className="text-green-400">सरी</span>
          </h2>
          <p className="text-sm text-green-300">
            Bringing nature closer to your home.
            Fresh plants. Pure air. Healthy life.
          </p>
        </div>

        {/* QUICK LINKS */}
        <div>
          <h3 className="font-semibold text-lg mb-4 text-green-400">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white transition">Contact</Link></li>
            <li><Link to="/shipping" className="hover:text-white transition">Shipping Policy</Link></li>
            <li><Link to="/refund" className="hover:text-white transition">Refund Policy</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition">Terms & Conditions</Link></li>
          </ul>
        </div>

        {/* TOP 10 AIR PURIFYING PLANTS */}
        <div>
          <h3 className="font-semibold text-lg mb-4 text-green-400">
            🌿 Top 10 Air Purifying Plants
          </h3>

          <ul className="space-y-2 text-sm grid grid-cols-2 gap-x-4">
            <li>Snake Plant</li>
            <li>Money Plant</li>
            <li>Areca Palm</li>
            <li>Peace Lily</li>
            <li>Aloe Vera</li>
            <li>Spider Plant</li>
            <li>Rubber Plant</li>
            <li>Boston Fern</li>
            <li>Bamboo Palm</li>
            <li>Tulsi Plant</li>
          </ul>
        </div>

        {/* CONTACT INFO */}
        <div>
          <h3 className="font-semibold text-lg mb-4 text-green-400">
            Contact
          </h3>
          <p className="text-sm mb-2">
            📍 Banwari nagar ,Sihani chungi ,Ghaziabad ,Uttar Pradesh 201001
          </p>
          <p className="text-sm mb-2">
            📞 +91 9990639348
          </p>
          <p className="text-sm">
            ✉ onlinenurseryofficial@gmail.com
          </p>
        </div>

      </div>

      {/* BOTTOM BAR */}
      <div className="mt-10 border-t border-green-800 dark:border-slate-800 pt-4 text-center text-sm text-green-400 dark:text-green-500">
        © {new Date().getFullYear()} NURसरी. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;
