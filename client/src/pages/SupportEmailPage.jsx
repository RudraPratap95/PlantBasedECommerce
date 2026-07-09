import { useState } from "react";
import { useNavigate } from "react-router-dom";

function SupportEmailPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    subject: "",
    message: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.subject || !formData.message) {
      alert("Please fill all fields");
      return;
    }

    alert("Your email has been sent to support 🌿");

    setFormData({
      subject: "",
      message: "",
    });

    navigate(-1); // go back
  };

  return (
    <div className="min-h-screen bg-green-50 py-12 px-6">
      <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-xl p-8">

        <h2 className="text-2xl font-bold text-green-900 mb-6">
          Send Email to Support
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          <input
            type="text"
            placeholder="Subject"
            value={formData.subject}
            onChange={(e) =>
              setFormData({ ...formData, subject: e.target.value })
            }
            className="w-full border p-3 rounded focus:border-green-600 outline-none"
          />

          <textarea
            placeholder="Write your message..."
            rows="5"
            value={formData.message}
            onChange={(e) =>
              setFormData({ ...formData, message: e.target.value })
            }
            className="w-full border p-3 rounded focus:border-green-600 outline-none"
          />

          <button
            type="submit"
            className="w-full bg-green-700 text-white py-3 rounded hover:bg-green-800 transition"
          >
            Send Email
          </button>
        </form>
      </div>
    </div>
  );
}

export default SupportEmailPage;
