// src/app/contact-us/page.tsx
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';

export default function ContactUsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <MessageSquare className="w-12 h-12" />
            <h1 className="text-4xl font-bold">Contact Us</h1>
          </div>
          <p className="text-xl text-blue-100 max-w-3xl">
            Have questions or feedback? We'd love to hear from you!
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Information */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Get in Touch</h2>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <Mail className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                      <a href="mailto:asifqh2@gmail.com" className="text-blue-600 hover:underline">
                        asifqh2@gmail.com
                      </a>
                      <p className="text-sm text-gray-500 mt-1">
                        We'll respond as soon as possible
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-green-100 p-3 rounded-lg">
                      <Phone className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
                      <a href="tel:+918850484674" className="text-blue-600 hover:underline">
                        +91 8850484674
                      </a>
                      <p className="text-sm text-gray-500 mt-1">
                        Sun-Mon, 11AM - 1PM IST
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-purple-100 p-3 rounded-lg">
                      <MapPin className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Address</h3>
                      <p className="text-gray-600">
                        Mumbai, Maharashtra<br />
                        India - 400050
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-2">Quick Response</h3>
                <p className="text-sm text-gray-600">
                  For urgent queries, please include "URGENT" in your subject line. 
                  We prioritize urgent requests and respond within a few hours/days.
                </p>
              </div>
            </div>

            {/* Contact actions */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Send us an Email</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                  For questions, feedback, or content requests, email us directly. Please include your name and a
                  clear description so we can help you quickly.
                </p>
                <a
                  href="mailto:asifqh2@gmail.com?subject=Phyziks.space%20enquiry"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Send className="w-5 h-5" />
                  Email Phyziks.space
                </a>
                <p className="text-sm text-gray-500 mt-4">
                  This opens your email application and sends your message directly to our support email address.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
