import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HelpCircle,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Mail,
} from "lucide-react";
import ChatSupport from "./ChatSupport";

function HelpSupport() {
  const [openFaq, setOpenFaq] = useState(null);
  const navigate = useNavigate();   // ✅ ADD THIS

  const faqs = [
    {
      question: "How do I care for my indoor plants?",
      answer:
        "Each plant has specific needs. Generally, ensure they have adequate light, water when the top inch of soil is dry, and keep them away from drafts. Check specific plant details on our product pages.",
    },
    {
      question: "What is your return policy?",
      answer:
        "We accept returns within 7 days of delivery if the plant arrives damaged. Please take photos of the damage and contact us immediately.",
    },
    {
      question: "Do you ship internationally?",
      answer:
        "Currently, we only ship within India. We are working on expanding our delivery network soon.",
    },
    {
      question: "How can I track my order?",
      answer:
        "You can track your order in the 'My Orders' section of your profile. We also send SMS and email updates.",
    },
  ];

  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 transition-colors">
        Help & Support
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Contact Options */}
        <div className="md:col-span-1 space-y-4">

          {/* Live Chat */}
          <div className="bg-green-50 p-6 rounded-xl border border-green-100">
            <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Live Chat
            </h3>
            <p className="text-sm text-green-700 mb-4">
              Chat with our plant experts for immediate assistance.
            </p>
            <button
              onClick={() => setIsChatOpen(true)}
              className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition"
            >
              Start Chat
            </button>
          </div>

          {/* Email Support */}
          <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Email Support
            </h3>
            <p className="text-sm text-blue-700 mb-4">
              Send us an email and we'll get back to you within 24 hours.
            </p>
            <button
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition"
              onClick={() => navigate("/support-email")}   // ✅ WORKING
            >
              Send Email
            </button>
          </div>
        </div>

        {/* FAQs */}
        <div className="md:col-span-2">
          <h3 className="font-semibold text-lg text-gray-800 dark:text-white mb-4 flex items-center gap-2 transition-colors">
            <HelpCircle className="w-5 h-5 text-gray-500 dark:text-slate-400 transition-colors" />
            Frequently Asked Questions
          </h3>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden transition-colors"
              >
                <button
                  onClick={() =>
                    setOpenFaq(openFaq === index ? null : index)
                  }
                  className="w-full flex justify-between items-center p-4 text-left bg-white dark:bg-slate-800 hover:bg-gray-50 dark:bg-slate-800/50 transition transition-colors"
                >
                  <span className="font-medium text-gray-800 dark:text-white transition-colors">
                    {faq.question}
                  </span>

                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-500 dark:text-slate-400 transition-colors" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500 dark:text-slate-400 transition-colors" />
                  )}
                </button>

                {openFaq === index && (
                  <div className="p-4 bg-gray-50 dark:bg-slate-800/50 text-gray-600 dark:text-slate-300 border-t border-gray-200 dark:border-slate-700 transition-colors">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <ChatSupport isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}

export default HelpSupport;
