import { useState } from "react";

function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("🌿 Thank you! Our team will contact you soon.");
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-700 overflow-hidden">

      {/* Floating background circles */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-green-500 opacity-20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-10 right-20 w-80 h-80 bg-green-300 opacity-20 rounded-full blur-3xl animate-pulse"></div>

      <div className="relative z-10 max-w-6xl mx-auto py-20 px-6">

        {/* HEADER */}
        <div className="text-center text-white mb-16 animate-fadeIn">
          <h1 className="text-5xl font-bold mb-4 tracking-wide">
            Get In Touch 🌿
          </h1>
          <p className="text-green-200 text-lg">
            We'd love to hear from you. Let’s grow something beautiful together.
          </p>
        </div>

        {/* CONTACT CARD */}
        <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-3xl shadow-2xl grid md:grid-cols-2 overflow-hidden">

          {/* LEFT INFO PANEL */}
          <div className="p-10 text-white space-y-6 animate-slideLeft">
            <h2 className="text-2xl font-semibold">
              Contact Information
            </h2>

            <div className="space-y-4 text-green-100">
              <p>📍Banwari nagar ,Sihani chungi ,Ghaziabad ,Uttar Pradesh 201001 </p>
              <p>📞 +91 9990639348 </p>
              <p>✉️onlinenurseryofficial@gmail.com</p>
              <p>🕒 Mon – Sat | 9AM – 6PM</p>
            </div>

            <div className="pt-6 text-green-200 text-sm">
              We usually respond within 24 hours.
            </div>
          </div>

          {/* RIGHT FORM PANEL */}
          <div className="bg-white p-10 animate-slideRight">
            <h2 className="text-2xl font-bold text-green-900 mb-6">
              Send a Message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="relative">
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-gray-300 focus:border-green-600 outline-none py-3 transition-all duration-300"
                />
              </div>

              <div className="relative">
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-gray-300 focus:border-green-600 outline-none py-3 transition-all duration-300"
                />
              </div>

              <div className="relative">
                <textarea
                  name="message"
                  rows="4"
                  placeholder="Write your message..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-gray-300 focus:border-green-600 outline-none py-3 transition-all duration-300"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-green-800 text-white py-3 rounded-full hover:bg-green-900 hover:shadow-lg hover:scale-105 transition duration-300"
              >
                Send Message
              </button>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ContactPage;
