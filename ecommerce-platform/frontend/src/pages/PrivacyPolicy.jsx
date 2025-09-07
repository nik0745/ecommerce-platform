import React from 'react';
import {
  ShieldCheckIcon,
  EyeIcon,
  LockClosedIcon,
  UserGroupIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const PrivacyPolicy = () => {
  const sections = [
    {
      title: 'Information We Collect',
      icon: DocumentTextIcon,
      content: [
        {
          subtitle: 'Personal Information',
          text: 'We collect personal information you provide directly to us, such as when you create an account, make a purchase, or contact us. This includes your name, email address, phone number, shipping address, and payment information.'
        },
        {
          subtitle: 'Usage Information',
          text: 'We automatically collect information about your interactions with our website, including pages visited, products viewed, search queries, and time spent on our site.'
        },
        {
          subtitle: 'Device Information',
          text: 'We collect information about the device you use to access our services, including IP address, browser type, operating system, and device identifiers.'
        }
      ]
    },
    {
      title: 'How We Use Your Information',
      icon: UserGroupIcon,
      content: [
        {
          subtitle: 'Service Provision',
          text: 'We use your information to provide, maintain, and improve our services, process transactions, and deliver products to you.'
        },
        {
          subtitle: 'Communication',
          text: 'We may use your contact information to send you important updates about your orders, account changes, and promotional offers (with your consent).'
        },
        {
          subtitle: 'Personalization',
          text: 'We use your information to personalize your shopping experience, recommend products, and show relevant content and advertisements.'
        },
        {
          subtitle: 'Analytics and Improvement',
          text: 'We analyze usage patterns to understand how our services are used and to improve our website functionality and user experience.'
        }
      ]
    },
    {
      title: 'Information Sharing',
      icon: EyeIcon,
      content: [
        {
          subtitle: 'Service Providers',
          text: 'We share information with trusted third-party service providers who help us operate our business, such as payment processors, shipping companies, and email service providers.'
        },
        {
          subtitle: 'Legal Requirements',
          text: 'We may disclose your information if required by law, legal process, or to protect the rights, property, and safety of MixIt, our users, or others.'
        },
        {
          subtitle: 'Business Transfers',
          text: 'In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.'
        },
        {
          subtitle: 'Consent',
          text: 'We may share your information with your explicit consent for specific purposes not covered in this policy.'
        }
      ]
    },
    {
      title: 'Data Security',
      icon: LockClosedIcon,
      content: [
        {
          subtitle: 'Protection Measures',
          text: 'We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.'
        },
        {
          subtitle: 'Secure Transmission',
          text: 'We use SSL encryption to protect sensitive information during transmission, including payment details and personal data.'
        },
        {
          subtitle: 'Access Controls',
          text: 'We restrict access to personal information to employees and contractors who need it to perform their job functions and who are bound by confidentiality obligations.'
        },
        {
          subtitle: 'Data Retention',
          text: 'We retain personal information only for as long as necessary to fulfill the purposes for which it was collected or as required by law.'
        }
      ]
    },
    {
      title: 'Your Rights',
      icon: ShieldCheckIcon,
      content: [
        {
          subtitle: 'Access and Correction',
          text: 'You have the right to access, update, or correct your personal information. You can do this through your account settings or by contacting us.'
        },
        {
          subtitle: 'Data Portability',
          text: 'You can request a copy of your personal information in a structured, machine-readable format.'
        },
        {
          subtitle: 'Deletion',
          text: 'You can request deletion of your personal information, subject to certain legal and business requirements.'
        },
        {
          subtitle: 'Opt-out',
          text: 'You can opt-out of promotional communications at any time by using the unsubscribe link in emails or updating your communication preferences.'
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
          <ShieldCheckIcon className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-xl text-gray-600 mb-6">
            Your privacy is important to us. This policy explains how we collect, use, and protect your information.
          </p>
          <p className="text-sm text-gray-500">
            Last updated: {lastUpdated}
          </p>
        </div>

        {/* Introduction */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">Important Notice</h2>
          <p className="text-blue-800 leading-relaxed">
            At MixIt, we are committed to protecting your privacy and maintaining the security of your personal information. 
            This Privacy Policy describes how we collect, use, disclose, and safeguard your information when you visit our 
            website or use our services. Please read this policy carefully to understand our practices regarding your personal data.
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
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">
                        {item.subtitle}
                      </h3>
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

        {/* Cookies Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <div className="flex items-center mb-4">
            <ExclamationTriangleIcon className="h-6 w-6 text-orange-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Cookies and Tracking Technologies</h2>
          </div>
          
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              We use cookies and similar tracking technologies to enhance your browsing experience, analyze website traffic, 
              and personalize content. Cookies are small data files stored on your device when you visit our website.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Essential Cookies</h3>
                <p className="text-sm">Required for the website to function properly and cannot be disabled.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Analytics Cookies</h3>
                <p className="text-sm">Help us understand how visitors interact with our website.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Marketing Cookies</h3>
                <p className="text-sm">Used to deliver relevant advertisements and track campaign effectiveness.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Preference Cookies</h3>
                <p className="text-sm">Remember your choices and preferences to enhance your experience.</p>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 mt-4">
              You can control cookie preferences through your browser settings. However, disabling certain cookies may 
              limit website functionality.
            </p>
          </div>
        </div>

        {/* Third-Party Services */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Third-Party Services</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Payment Processors</h3>
              <p className="text-gray-700 text-sm">
                We use secure payment processors like Razorpay to handle transactions. These services have their own 
                privacy policies governing the collection and use of your payment information.
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Analytics Services</h3>
              <p className="text-gray-700 text-sm">
                We use Google Analytics and similar services to understand website usage. These services may collect 
                and process data according to their own privacy policies.
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Email Services</h3>
              <p className="text-gray-700 text-sm">
                We use email service providers to send transactional and marketing emails. Your email address and 
                communication preferences are shared with these services.
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Social Media</h3>
              <p className="text-gray-700 text-sm">
                Our website may include social media features that collect information about your interactions with 
                social content and may track you across sites.
              </p>
            </div>
          </div>
        </div>

        {/* Children's Privacy */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Children's Privacy</h2>
          <p className="text-gray-700 leading-relaxed">
            Our services are not intended for children under the age of 13. We do not knowingly collect personal 
            information from children under 13. If you are a parent or guardian and believe your child has provided 
            us with personal information, please contact us immediately so we can delete such information.
          </p>
        </div>

        {/* International Transfers */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">International Data Transfers</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Your information may be transferred to and processed in countries other than your country of residence. 
            These countries may have different data protection laws than your country.
          </p>
          <p className="text-gray-700 leading-relaxed">
            When we transfer your information internationally, we ensure appropriate safeguards are in place to 
            protect your personal data in accordance with applicable privacy laws.
          </p>
        </div>

        {/* Contact and Changes */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Updates and Contact Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Policy Updates</h3>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">
                We may update this Privacy Policy periodically. We will notify you of significant changes by 
                posting the updated policy on our website and updating the "Last Updated" date.
              </p>
              <p className="text-gray-700 text-sm leading-relaxed">
                Your continued use of our services after any changes constitutes acceptance of the updated policy.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Contact Us</h3>
              <p className="text-gray-700 text-sm leading-relaxed mb-4">
                If you have questions, concerns, or requests regarding this Privacy Policy or our data practices, 
                please contact us:
              </p>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> privacy@mixit.com</p>
                <p><strong>Phone:</strong> +91 80 4567 8900</p>
                <p><strong>Address:</strong> 123 Business District, Electronic City, Bangalore - 560100</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 p-6 bg-gray-100 rounded-lg">
          <p className="text-gray-600 text-sm">
            This Privacy Policy is effective as of {lastUpdated}. By using our services, you acknowledge that you 
            have read and understood this policy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
