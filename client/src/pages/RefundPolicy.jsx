function RefundPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-20 px-6 animate-pageEnter">

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-12">

        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Refund & Replacement Policy
          </h1>
          <p className="text-gray-500">
            Last updated: 11 March 2026
          </p>
        </div>

        <PolicySection
          title="1. Damaged or Incorrect Items"
          paragraph="If you receive a damaged or incorrect plant, you must report it within 48 hours (2 days) of delivery with clear photos as proof. After verification, we will provide a replacement or refund."
        />

        <PolicySection
          title="2. Plant Care Responsibility"
          paragraph="Plants require proper care including watering, sunlight, and soil conditions. If a plant dies after 2 days of delivery, NURसरी will not be responsible for replacement or refund."
        />

        <PolicySection
          title="3. Cancellation Policy"
          paragraph="Orders can be cancelled before dispatch. Once shipped, cancellations are not allowed."
        />

        <PolicySection
          title="4. Refund Process"
          paragraph="Approved refunds will be processed within 5–7 working days to the original payment method."
        />

        <PolicySection
          title="Contact Support"
          paragraph="For refund requests, contact us at:"
          extra={
            <>
              <p className="mt-3 text-gray-700">📧 support@nursery.com</p>
              <p className="text-gray-700">📞 +91 9876543210</p>
            </>
          }
        />

      </div>
    </div>
  );
}

export default RefundPolicy;

/* Reusable Section */
function PolicySection({ title, paragraph, extra }) {
  return (
    <div className="mb-10 border-l-4 border-green-600 pl-6 animate-sectionFade">
      <h2 className="text-xl font-semibold text-gray-800 mb-3">
        {title}
      </h2>

      <p className="text-gray-600 leading-relaxed">
        {paragraph}
      </p>

      {extra}
    </div>
  );
}
