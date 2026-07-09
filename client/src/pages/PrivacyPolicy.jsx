function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-20 px-6 animate-pageEnter">

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-12">

        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Privacy Policy
          </h1>
          <p className="text-gray-500">
            Last updated: March 2026
          </p>
        </div>

        <PolicySection
          title="1. Information We Collect"
          content={[
            "Name",
            "Email Address",
            "Phone Number",
            "Delivery Address",
          ]}
        />

        <PolicySection
          title="2. How We Use Your Information"
          content={[
            "Process and deliver your orders",
            "Provide customer support",
            "Improve our services",
            "Send order updates",
          ]}
        />

        <PolicySection
          title="3. Data Protection"
          paragraph="We apply appropriate technical and organizational security measures to protect your personal information."
        />

        <PolicySection
          title="4. Sharing of Information"
          paragraph="We do not sell or rent your personal information. Data is shared only for order fulfillment or legal compliance."
        />

        <PolicySection
          title="5. Cookies"
          paragraph="We use cookies to improve your browsing experience and analyze website performance."
        />

        <PolicySection
          title="6. Contact Us"
          paragraph="For any privacy-related concerns, contact:"
          extra={
            <>
              <p className="mt-3 text-gray-700">📧 support@nursery.com</p>
              <p className="text-gray-700">📞 +91 98765 43210</p>
            </>
          }
        />

      </div>
    </div>
  );
}

export default PrivacyPolicy;

function PolicySection({ title, paragraph, content, extra }) {
  return (
    <div className="mb-10 border-l-4 border-green-600 pl-6 animate-sectionFade">
      <h2 className="text-xl font-semibold text-gray-800 mb-3">
        {title}
      </h2>

      {paragraph && (
        <p className="text-gray-600 leading-relaxed">
          {paragraph}
        </p>
      )}

      {content && (
        <ul className="list-disc ml-6 mt-3 text-gray-600 space-y-1">
          {content.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}

      {extra}
    </div>
  );
}
