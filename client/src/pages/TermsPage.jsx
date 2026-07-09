function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-20 px-6 animate-pageEnter">

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-12">

        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl bold text-gray-900 mb-3">
            Terms of Service
          </h1>
          <p className="text-gray-500">
            Last updated: 20 February 2026
          </p>
        </div>

        <PolicySection
          title="TERMS OF SERVICE AGREEMENT" 
          paragraph="PLEASE READ THIS TERMS OF SERVICE AGREEMENT CAREFULLY. BY USING THIS WEBSITE OR ORDERING PRODUCTS FROM THIS WEBSITE YOU AGREE TO BE BOUND BY ALL OF THE TERMS AND CONDITIONS OF THIS AGREEMENT. This Terms of service Agreement (THE AGREEMENT) governs your use of this website, www.onlinenursery.com, FUSION SERVICES  offer of products for purchase on this website.  This Agreement includes, and incorporates by this reference, the policies and guidelines referenced below. FUSION SERVICES  reserves the right to change or revise the terms and conditions of this Agreement at any time by posting any changes or a revised Agreement on this Website.FUSION SERVICES  encourages you to review this Agreement whenever you visit the Website to make sure that you understand the terms and conditions governing use of the Website. This Agreement does not alter in any way the terms or conditions of any other written agreement you may have with FUSION SERVICES for other products or services. "/>
    
        {
            <>
              <p className="mt-3 text-gray-700"> onlinenurseryofficial@gmail.com</p>
              <p className="text-gray-700">📞 +91 9990639348</p>
            </>
          }
        

      </div>
    </div>
  );
}

export default TermsPage;


/* Reusable Section Component */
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
