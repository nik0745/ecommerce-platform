import React, { useState } from 'react';
import {
  ChevronDownIcon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
  ShoppingBagIcon,
  TruckIcon,
  CreditCardIcon,
  UserIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

const FAQ = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedItems, setExpandedItems] = useState(new Set());

  const faqCategories = [
    { id: 'all', name: 'All Questions', icon: QuestionMarkCircleIcon },
    { id: 'orders', name: 'Orders & Shipping', icon: ShoppingBagIcon },
    { id: 'delivery', name: 'Delivery', icon: TruckIcon },
    { id: 'payments', name: 'Payments', icon: CreditCardIcon },
    { id: 'account', name: 'Account & Profile', icon: UserIcon },
    { id: 'returns', name: 'Returns & Refunds', icon: ShieldCheckIcon },
    { id: 'support', name: 'Customer Support', icon: ChatBubbleLeftRightIcon }
  ];

  const faqData = [
    // Orders & Shipping
    {
      category: 'orders',
      question: 'How do I place an order?',
      answer: 'To place an order, browse our products, add items to your cart, and proceed to checkout. You\'ll need to provide delivery address and payment information to complete your purchase.'
    },
    {
      category: 'orders',
      question: 'Can I modify or cancel my order?',
      answer: 'You can modify or cancel your order within 30 minutes of placing it, provided it hasn\'t been dispatched. Go to "My Orders" and click on the order you want to modify or cancel.'
    },
    {
      category: 'orders',
      question: 'How do I track my order?',
      answer: 'Once your order is shipped, you\'ll receive a tracking number via email and SMS. You can also track your order in the "My Orders" section of your account.'
    },
    
    // Delivery
    {
      category: 'delivery',
      question: 'What are the delivery charges?',
      answer: 'We offer free delivery on orders above ₹499. For orders below ₹499, standard delivery charges of ₹50 apply. Express delivery is available for ₹100 additional.'
    },
    {
      category: 'delivery',
      question: 'How long does delivery take?',
      answer: 'Standard delivery takes 3-5 business days. Express delivery takes 1-2 business days in major cities. Delivery times may vary during festivals and peak seasons.'
    },
    {
      category: 'delivery',
      question: 'Do you deliver to my area?',
      answer: 'We deliver to most areas across India. Enter your pincode during checkout to check if delivery is available in your area and see estimated delivery times.'
    },
    {
      category: 'delivery',
      question: 'What if I\'m not available during delivery?',
      answer: 'Our delivery partner will attempt delivery twice. If you\'re not available, the package will be returned to the nearest pickup point. You\'ll receive SMS with pickup details.'
    },

    // Payments
    {
      category: 'payments',
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, debit cards, net banking, UPI, wallets (Paytm, PhonePe, Google Pay), and cash on delivery (for eligible orders).'
    },
    {
      category: 'payments',
      question: 'Is it safe to pay online?',
      answer: 'Yes, absolutely! We use industry-standard SSL encryption and partner with trusted payment gateways like Razorpay to ensure your payment information is secure.'
    },
    {
      category: 'payments',
      question: 'When will my payment be charged?',
      answer: 'For prepaid orders, payment is charged immediately upon order confirmation. For cash on delivery, payment is collected at the time of delivery.'
    },

    // Account & Profile
    {
      category: 'account',
      question: 'How do I create an account?',
      answer: 'Click on "Sign Up" at the top of the page, provide your email and create a password. You\'ll receive a verification email to activate your account.'
    },
    {
      category: 'account',
      question: 'I forgot my password. How do I reset it?',
      answer: 'Click "Forgot Password" on the login page, enter your email address, and we\'ll send you a password reset link. Follow the instructions in the email to create a new password.'
    },
    {
      category: 'account',
      question: 'How do I update my profile information?',
      answer: 'Go to "My Account" > "Profile Information" to update your personal details, contact information, and preferences. Remember to save your changes.'
    },

    // Returns & Refunds
    {
      category: 'returns',
      question: 'What is your return policy?',
      answer: 'We offer a 30-day return policy for most items. Products must be in original condition with tags and packaging. Some items like personalized products are not eligible for returns.'
    },
    {
      category: 'returns',
      question: 'How do I return a product?',
      answer: 'Go to "My Orders", find the order you want to return, and click "Return Items". Follow the instructions to schedule a pickup. We\'ll collect the item from your address.'
    },
    {
      category: 'returns',
      question: 'When will I receive my refund?',
      answer: 'Refunds are processed within 3-5 business days after we receive the returned item. The amount will be credited to your original payment method or wallet.'
    },

    // Customer Support
    {
      category: 'support',
      question: 'How can I contact customer support?',
      answer: 'You can reach us via live chat, email (support@mixit.com), phone (+91 80 4567 8900), or through the contact form on our website. We\'re available Mon-Sat 9 AM to 7 PM.'
    },
    {
      category: 'support',
      question: 'Do you have 24/7 customer support?',
      answer: 'Our customer support is available Monday to Saturday from 9 AM to 7 PM, and Sunday from 10 AM to 6 PM. For urgent issues, you can email us anytime and we\'ll respond within 24 hours.'
    },
    {
      category: 'support',
      question: 'How do I report a problem with my order?',
      answer: 'You can report order issues through "My Orders" > "Need Help" or contact our support team directly. We\'ll investigate and resolve the issue as quickly as possible.'
    }
  ];

  const toggleExpanded = (index) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  const filteredFaqs = faqData.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-gray-600">
            Find quick answers to common questions about shopping with MixIt
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="relative max-w-md mx-auto">
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Category Filter */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Browse by Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {faqCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`p-3 rounded-lg border transition-all text-center ${
                  activeCategory === category.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <category.icon className={`h-6 w-6 mx-auto mb-2 ${
                  activeCategory === category.id ? 'text-white' : 'text-gray-600'
                }`} />
                <span className="text-sm font-medium">{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* FAQ List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {filteredFaqs.length === 0 ? (
            <div className="p-8 text-center">
              <QuestionMarkCircleIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No FAQs found</h3>
              <p className="text-gray-500">
                Try adjusting your search terms or browse different categories.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredFaqs.map((faq, index) => (
                <div key={index} className="p-6">
                  <button
                    onClick={() => toggleExpanded(index)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <h3 className="text-lg font-medium text-gray-900 pr-4">
                      {faq.question}
                    </h3>
                    <ChevronDownIcon
                      className={`h-5 w-5 text-gray-500 transition-transform ${
                        expandedItems.has(index) ? 'transform rotate-180' : ''
                      }`}
                    />
                  </button>
                  
                  {expandedItems.has(index) && (
                    <div className="mt-4 pr-8">
                      <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Still Need Help Section */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Still Need Help?</h2>
          <p className="text-blue-100 mb-6">
            Can't find the answer you're looking for? Our customer support team is here to help you.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Start Live Chat
            </button>
            <a
              href="/contact"
              className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Contact Us
            </a>
            <a
              href="tel:+918045678900"
              className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Call Support
            </a>
          </div>
        </div>

        {/* Popular Topics */}
        <div className="mt-12 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Help Topics</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Order Status', description: 'Check your order status and tracking' },
              { title: 'Payment Issues', description: 'Resolve payment and billing problems' },
              { title: 'Return Process', description: 'Learn how to return or exchange items' },
              { title: 'Account Settings', description: 'Manage your profile and preferences' },
              { title: 'Delivery Problems', description: 'Report delivery issues and delays' },
              { title: 'Product Information', description: 'Get details about products and specifications' }
            ].map((topic, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                <h4 className="font-medium text-gray-900 mb-2">{topic.title}</h4>
                <p className="text-sm text-gray-600">{topic.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
