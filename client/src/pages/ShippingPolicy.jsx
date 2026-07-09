function ShippingPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-20 px-6 animate-pageEnter">

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-12">

        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Shipping & Plant Health Policy
          </h1>
          <p className="text-gray-500">
            Last updated: March 2026
          </p>
        </div>

        <PolicySection
          title="1. Careful Packaging"
          paragraph="At NURसरी, we carefully pack every plant to ensure it reaches you in healthy condition. Since plants are living products, minor variations may occur."
        />

        <PolicySection
          title="2. Delivery Responsibility"
          paragraph="Once the order is successfully delivered, proper plant care (watering, sunlight, soil conditions) becomes the customer's responsibility."
        />

        <PolicySection
          title="3. Damaged or Dead Plants"
          paragraph="If a plant appears damaged at delivery, customers must raise a complaint within 48 hours (2 days) with clear photographs for verification."
        />

        <PolicySection
          title="Important Notice"
          paragraph="Any complaint raised after 2 days of delivery will not be accepted. NURसरी will not be responsible for plant damage or death reported later."
          highlight
        />

        <PolicySection
          title="4. Refund & Replacement"
          paragraph="Refunds or replacements are applicable only if the issue is reported within the allowed complaint window and verified by our support team."
        />

        <PolicySection
          title="5. Contact Support"
          paragraph="For shipping-related issues, please contact:"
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

export default ShippingPolicy;


/* Reusable Section Component */
function PolicySection({ title, paragraph, extra, highlight }) {
  return (
    <div
      className={`mb-10 pl-6 border-l-4 ${
        highlight
          ? "border-red-500 bg-red-50 p-6 rounded-lg"
          : "border-green-600"
      } animate-sectionFade`}
    >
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
