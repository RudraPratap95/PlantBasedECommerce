import { useEffect, useState } from "react";

function AboutPage() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  return (
    <div className="min-h-screen bg-green-50 px-6 py-12">
      <div className="max-w-6xl mx-auto space-y-16">

        {/* HERO SECTION */}
        <div
          className={`text-center transition-all duration-6000 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-50"
          }`}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-green-900 mb-6">
            About NUR<span className="text-green-600">सरी</span>
          </h1>

          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            At NURसरी, we believe plants are not just decorations —
            they are life, freshness, and positivity for every home.
          </p>
        </div>

        {/* IMAGE + STORY SECTION */}
        <div
          className={`grid md:grid-cols-2 gap-10 items-center transition-all duration-1000 delay-200 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <img
            src="https://images.unsplash.com/photo-1491147334573-44cbb4602074"
            alt="Plants"
            className="rounded-2xl shadow-lg object-cover h-80 w-full"
          />

          <div>
            <h2 className="text-2xl font-semibold text-green-800 mb-4">
              Our Mission 🌱
            </h2>
            <p className="text-gray-700 mb-4">
              Our mission is to promote greenery and make quality plants
              accessible to every household. We aim to encourage a healthier
              and greener lifestyle.
            </p>
            <p className="text-gray-700">
              From indoor plants to fruit trees, we carefully select and
              nurture every plant before delivering it to your doorstep.
            </p>
          </div>
        </div>

        {/* WHY CHOOSE US SECTION */}
        <div
          className={`transition-all duration-1000 delay-500 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <h2 className="text-3xl font-semibold text-center text-green-900 mb-10">
            Why Choose Us?
          </h2>

          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="bg-white p-6 rounded-2xl shadow hover:shadow-xl transition">
              <h3 className="text-xl font-bold text-green-700 mb-3">
                🌿 Healthy Plants
              </h3>
              <p className="text-gray-600">
                We ensure every plant is fresh and well-nurtured before delivery.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow hover:shadow-xl transition">
              <h3 className="text-xl font-bold text-green-700 mb-3">
                🚚 Fast Delivery
              </h3>
              <p className="text-gray-600">
                Safe and secure delivery with care instructions.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow hover:shadow-xl transition">
              <h3 className="text-xl font-bold text-green-700 mb-3">
                💚 Customer Support
              </h3>
              <p className="text-gray-600">
                Dedicated support to help you grow your green space.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default AboutPage;
