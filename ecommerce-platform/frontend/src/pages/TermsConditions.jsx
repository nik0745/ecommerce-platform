import React from 'react';
import {
  DocumentTextIcon,
  ScaleIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  TruckIcon,
  UserIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

const TermsConditions = () => {
  const sections = [
    {
      title: 'Acceptance of Terms',
      icon: DocumentTextIcon,
      content: [
        {
          text: 'By accessing and using MixIt\'s website and services, you accept and agree to be bound by the terms and provision of this agreement. These Terms of Service constitute a legally binding agreement between you and MixIt.'
        },
        {
          text: 'If you do not agree to abide by the above, please do not use our service. We reserve the right to modify these terms at any time without prior notice.'
        }
      ]
    },
    {
      title: 'User Accounts',
      icon: UserIcon,
      content: [
        {
          subtitle: 'Account Registration',
          text: 'To access certain features of our service, you must register for an account. You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate, current, and complete.'
        },
        {
          subtitle: 'Account Security',
          text: 'You are responsible for safeguarding the password and all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.'
        },
        {
          subtitle: 'Account Termination',
          text: 'We reserve the right to terminate or suspend your account at any time for violations of these terms or for any other reason at our sole discretion.'
        }
      ]
    },
    {
      title: 'Product Information and Availability',
      icon: ShieldCheckIcon,
      content: [
        {
          subtitle: 'Product Descriptions',
          text: 'We strive to provide accurate product descriptions, images, and pricing. However, we do not warrant that product descriptions or other content is accurate, complete, reliable, current, or error-free.'
        },
        {
          subtitle: 'Availability',
          text: 'All products are subject to availability. We reserve the right to limit the quantity of products available for purchase and to discontinue products at any time.'
        },
        {
          subtitle: 'Pricing',
          text: 'Prices for products are subject to change without notice. We reserve the right to modify or discontinue any product or service at any time.'
        }
      ]
    },
    {
      title: 'Orders and Payment',
      icon: CreditCardIcon,
      content: [
        {
          subtitle: 'Order Acceptance',
          text: 'Your receipt of an order confirmation does not signify our acceptance of your order. We reserve the right to accept or decline any order for any reason.'
        },
        {
          subtitle: 'Payment Terms',
          text: 'Payment is due at the time of order placement. We accept various payment methods including credit cards, debit cards, and digital wallets. All payments are processed securely through our payment partners.'
        },
        {
          subtitle: 'Order Cancellation',
          text: 'You may cancel your order within 30 minutes of placement, provided it has not been dispatched. We reserve the right to cancel orders for reasons including but not limited to product availability, pricing errors, or fraud prevention.'
        }
      ]
    },
    {
      title: 'Shipping and Delivery',
      icon: TruckIcon,
      content: [
        {
          subtitle: 'Shipping Policy',
          text: 'We offer various shipping options with different delivery timeframes. Delivery times are estimates and may vary due to factors beyond our control.'
        },
        {
          subtitle: 'Risk of Loss',
          text: 'Risk of loss and title for products purchased from us pass to you upon delivery of the products to the carrier.'
        },
        {
          subtitle: 'Delivery Issues',
          text: 'If you experience issues with delivery, please contact our customer service team within 7 days of the expected delivery date.'
        }
      ]
    },
    {
      title: 'Returns and Refunds',
      icon: ScaleIcon,
      content: [
        {
          subtitle: 'Return Policy',
          text: 'We offer a 30-day return policy for most items. Products must be returned in their original condition with all tags and packaging.'
        },
        {
          subtitle: 'Refund Processing',
          text: 'Refunds will be processed to your original payment method within 5-7 business days after we receive the returned item.'
        },
        {
          subtitle: 'Non-Returnable Items',
          text: 'Certain items such as personalized products, perishables, and intimate apparel are not eligible for return for hygiene reasons.'
        }
      ]
    },
    {
      title: 'Prohibited Uses',
      icon: ExclamationTriangleIcon,
      content: [
        {
          text: 'You may not use our service for any unlawful purpose or to solicit others to perform unlawful acts. You may not violate any international, federal, provincial, or state regulations, rules, laws, or local ordinances.'
        },
        {
          text: 'You may not transmit any worms, viruses, or any code of a destructive nature. You may not infringe upon or violate our intellectual property rights or the intellectual property rights of others.'
        },
        {
          text: 'You may not harass, abuse, insult, harm, defame, slander, disparage, intimidate, or discriminate based on gender, sexual orientation, religion, ethnicity, race, age, national origin, or disability.'
        }
      ]
    },
    {
      title: 'Intellectual Property Rights',
      icon: ShieldCheckIcon,
      content: [
        {
          subtitle: 'Our Content',
          text: 'The service and its original content, features, and functionality are and will remain the exclusive property of MixIt and its licensors. The service is protected by copyright, trademark, and other laws.'
        },
        {
          subtitle: 'User Content',
          text: 'Our service may allow you to post, link, store, share and otherwise make available certain information, text, graphics, videos, or other material. You retain ownership of your content but grant us a license to use it.'
        },
        {
          subtitle: 'Trademark Policy',
          text: 'MixIt and related graphics, logos, service marks, and trade names used on our site are trademarks of MixIt and may not be used without permission.'
        }
      ]
    }
  ];

  const lastUpdated = 'December 15, 2024';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8 text-center">
          <DocumentTextIcon className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms & Conditions</h1>
          <p className="text-xl text-gray-600 mb-6">
            Please read these terms carefully before using our services. By using MixIt, you agree to these terms.
          </p>
          <p className="text-sm text-gray-500">
            Last updated: {lastUpdated}
          </p>
        </div>

        {/* Introduction */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">Welcome to MixIt</h2>
          <p className="text-blue-800 leading-relaxed">
            These Terms and Conditions ("Terms", "Terms and Conditions") govern your relationship with MixIt operated 
            by MixIt India Private Limited. Please read these Terms and Conditions carefully before using our Service. 
            Your access to and use of the Service is conditioned on your acceptance of and compliance with these Terms.
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center">
                  <section.icon className="h-6 w-6 text-blue-600 mr-3" />
                  <h2 className="text-xl font-bold text-gray-900">{section.title}</h2>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  {section.content.map((item, itemIndex) => (
                    <div key={itemIndex}>
                      {item.subtitle && (
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">
                          {item.subtitle}
                        </h3>
                      )}
                      <p className="text-gray-700 leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimers */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <div className="flex items-center mb-4">
            <ExclamationTriangleIcon className="h-6 w-6 text-orange-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Disclaimers</h2>
          </div>
          
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Service Availability</h3>
              <p className="text-sm">
                We do not guarantee that our service will be available at all times. We may experience hardware, 
                software, or other problems or need to perform maintenance related to the service, resulting in 
                interruptions, delays, or errors.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">No Warranty</h3>
              <p className="text-sm">
                Our service is provided on an "as is" and "as available" basis. We disclaim all warranties, 
                express or implied, including but not limited to implied warranties of merchantability, 
                fitness for a particular purpose, and non-infringement.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Limitation of Liability</h3>
              <p className="text-sm">
                In no event shall MixIt be liable for any indirect, incidental, special, consequential, or punitive 
                damages, including without limitation, loss of profits, data, use, goodwill, or other intangible 
                losses, resulting from your use of the service.
              </p>
            </div>
          </div>
        </div>

        {/* Governing Law */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <div className="flex items-center mb-4">
            <GlobeAltIcon className="h-6 w-6 text-blue-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Governing Law and Jurisdiction</h2>
          </div>
          
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              These Terms shall be interpreted and governed by the laws of India. Any disputes arising out of or 
              in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in 
              Bangalore, Karnataka, India.
            </p>
            
            <p>
              If any provision of these Terms is held to be invalid or unenforceable by a court, the remaining 
              provisions will remain in effect. These Terms constitute the entire agreement between us regarding 
              our Service and supersede and replace any prior agreements.
            </p>
          </div>
        </div>

        {/* Indemnification */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Indemnification</h2>
          <p className="text-gray-700 leading-relaxed">
            You agree to defend, indemnify, and hold harmless MixIt and its licensee and licensors, and their 
            employees, contractors, agents, officers and directors, from and against any and all claims, damages, 
            obligations, losses, liabilities, costs or debt, and expenses (including but not limited to attorney's fees).
          </p>
        </div>

        {/* Severability */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Severability and Waiver</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Severability</h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                If any provision of these Terms is held to be unenforceable or invalid, such provision will be 
                changed and interpreted to accomplish the objectives of such provision to the greatest extent 
                possible under applicable law and the remaining provisions will continue in full force and effect.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Waiver</h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                Except as provided herein, the failure to exercise a right or to require performance of an 
                obligation under this Terms shall not effect a party's ability to exercise such right or 
                require such performance at any time thereafter.
              </p>
            </div>
          </div>
        </div>

        {/* Contact and Changes */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Changes to Terms and Contact Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Terms Updates</h3>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. 
                If a revision is material, we will try to provide at least 30 days notice prior to any new 
                terms taking effect.
              </p>
              <p className="text-gray-700 text-sm leading-relaxed">
                Your continued use of the Service after we post any modifications to the Terms constitutes 
                acceptance of those changes.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">
                If you have any questions about these Terms and Conditions, please contact us:
              </p>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> legal@mixit.com</p>
                <p><strong>Phone:</strong> +91 80 4567 8900</p>
                <p><strong>Address:</strong> 123 Business District, Electronic City, Bangalore - 560100</p>
                <p><strong>Business Hours:</strong> Monday to Saturday, 9 AM to 7 PM IST</p>
              </div>
            </div>
          </div>
        </div>

        {/* Company Information */}
        <div className="bg-gray-100 rounded-lg p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Company Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
            <div>
              <p><strong>Company Name:</strong> MixIt India Private Limited</p>
              <p><strong>Registration Number:</strong> U74999KA2014PTC075123</p>
              <p><strong>Registered Office:</strong> 123 Business District, Electronic City, Bangalore - 560100, Karnataka, India</p>
            </div>
            <div>
              <p><strong>CIN:</strong> U74999KA2014PTC075123</p>
              <p><strong>GSTIN:</strong> 29AABCU9603R1ZS</p>
              <p><strong>Customer Care:</strong> support@mixit.com</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 p-6 bg-gray-900 text-white rounded-lg">
          <p className="text-sm">
            By using MixIt, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
          </p>
          <p className="text-xs mt-2 text-gray-300">
            These Terms and Conditions are effective as of {lastUpdated}.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsConditions;
