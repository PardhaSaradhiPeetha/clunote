export default function InfoPage() {
  return (
    <section className="min-h-screen bg-linear-to-br from-gray-50 to-blue-50 p-4 md:p-8 overflow-auto">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Help & Support Center
          </h1>
          <p className="text-gray-600">
            Everything you need to know about using our platform
          </p>
        </div>

        {/* How to Use Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            How to Use the Website
          </h2>

          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                1
              </div>
              <div>
                <h3 className="font-medium text-gray-800 mb-1">
                  Create Account
                </h3>
                <p className="text-gray-600">
                  Sign up using your email address and a secure password
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                2
              </div>
              <div>
                <h3 className="font-medium text-gray-800 mb-1">Upload Files</h3>
                <p className="text-gray-600">
                  Click the upload button to add your files to the platform
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                3
              </div>
              <div>
                <h3 className="font-medium text-gray-800 mb-1">Organize</h3>
                <p className="text-gray-600">
                  Create folders to organize your files efficiently
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                4
              </div>
              <div>
                <h3 className="font-medium text-gray-800 mb-1">
                  Access Anywhere
                </h3>
                <p className="text-gray-600">
                  Your files are accessible from any device with internet
                  connection
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-gray-800 mb-2">
                How secure are my files?
              </h3>
              <p className="text-gray-600">
                All files are encrypted and stored securely. We use
                industry-standard security practices.
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-800 mb-2">
                Can I share files with others?
              </h3>
              <p className="text-gray-600">
                Yes, you can generate shareable links for specific files or
                folders.
              </p>
            </div>
          </div>
        </div>

        {/* Contact & Support */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Contact & Support
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-5 rounded-xl">
              <h3 className="font-medium text-gray-800 mb-3">
                Technical Issues
              </h3>
              <p className="text-gray-600 mb-2">
                For technical problems and bugs:
              </p>
              <a
                href="mailto:tech@example.com"
                className="text-blue-600 hover:underline"
              >
                tech@example.com
              </a>
              <p className="text-sm text-gray-500 mt-3">
                Include screenshots if possible
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="font-medium text-gray-800 mb-4">Quick Links</h3>
            <div className="flex flex-wrap gap-4">
              <a href="#" className="text-blue-600 hover:underline">
                Privacy Policy
              </a>
              <a href="#" className="text-blue-600 hover:underline">
                Terms of Service
              </a>
              <a href="#" className="text-blue-600 hover:underline">
                clunote Documentation
              </a>
              <a href="#" className="text-blue-600 hover:underline">
                Status Page
              </a>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>
            © {new Date().getFullYear()} Your Company Name. All rights reserved.
          </p>
          <p className="mt-1">We're here to help you succeed.</p>
        </div>
      </div>
    </section>
  );
}
