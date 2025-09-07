import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBagIcon,
  TruckIcon,
  ShieldCheckIcon,
  HeartIcon,
  UserGroupIcon,
  GlobeAltIcon,
  SparklesIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const About = () => {
  const stats = [
    { label: 'Happy Customers', value: '50,000+', icon: UserGroupIcon },
    { label: 'Products Sold', value: '1M+', icon: ShoppingBagIcon },
    { label: 'Countries Served', value: '25+', icon: GlobeAltIcon },
    { label: 'Years of Excellence', value: '10+', icon: SparklesIcon }
  ];

  const values = [
    {
      title: 'Quality First',
      description: 'We partner with trusted brands and suppliers to ensure every product meets our high standards.',
      icon: ShieldCheckIcon
    },
    {
      title: 'Customer Obsessed',
      description: 'Your satisfaction is our priority. We go above and beyond to exceed your expectations.',
      icon: HeartIcon
    },
    {
      title: 'Fast & Reliable',
      description: 'Quick delivery, hassle-free returns, and 24/7 customer support whenever you need us.',
      icon: TruckIcon
    },
    {
      title: 'Innovation Driven',
      description: 'We continuously evolve our platform to provide the best shopping experience possible.',
      icon: SparklesIcon
    }
  ];

  const features = [
    'Curated product selection from trusted brands',
    'Secure payment processing with multiple options',
    'Fast and reliable shipping across India',
    'Easy returns and exchange policy',
    '24/7 customer support',
    'Personalized recommendations',
    'Exclusive deals and offers',
    'Mobile-optimized shopping experience'
  ];

  const team = [
    {
      name: 'Priya Sharma',
      role: 'CEO & Founder',
      image: '/api/placeholder/150/150',
      description: 'Visionary leader with 15+ years in e-commerce and retail innovation.'
    },
    {
      name: 'Rahul Gupta',
      role: 'CTO',
      image: '/api/placeholder/150/150',
      description: 'Technology expert focused on creating scalable and secure platforms.'
    },
    {
      name: 'Anita Patel',
      role: 'Head of Operations',
      image: '/api/placeholder/150/150',
      description: 'Operations specialist ensuring smooth fulfillment and customer experience.'
    },
    {
      name: 'Vikram Singh',
      role: 'Head of Product',
      image: '/api/placeholder/150/150',
      description: 'Product strategist dedicated to building user-centric shopping experiences.'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Revolutionizing Online Shopping
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
            We're on a mission to make shopping effortless, enjoyable, and accessible to everyone. 
            Since 2014, we've been connecting customers with the products they love.
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</p>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Our Story */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  Founded in 2014 by a team of passionate entrepreneurs, MixIt started as a small online store 
                  with a simple vision: to make quality products accessible to everyone across India.
                </p>
                <p>
                  What began as a modest startup has grown into one of India's most trusted e-commerce platforms, 
                  serving millions of customers with an ever-expanding catalog of products from electronics and 
                  fashion to home essentials and lifestyle accessories.
                </p>
                <p>
                  Our journey has been driven by one constant: putting our customers first. Every feature we build, 
                  every partnership we forge, and every decision we make is guided by our commitment to providing 
                  an exceptional shopping experience.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <img
                src="/api/placeholder/600/400"
                alt="Our team at work"
                className="rounded-lg shadow-xl"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-purple-600 opacity-10 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Values */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These core principles guide everything we do and shape our commitment to you
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <value.icon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{value.title}</h3>
                <p className="text-gray-600 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* What We Offer */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <img
                src="/api/placeholder/600/400"
                alt="Shopping experience"
                className="rounded-lg shadow-xl"
              />
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">What We Offer</h2>
              <p className="text-gray-700 mb-6 leading-relaxed">
                At MixIt, we've built more than just an online store – we've created a comprehensive 
                shopping ecosystem designed to make your life easier and more enjoyable.
              </p>
              
              <div className="space-y-3">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Meet Our Team */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The passionate people behind MixIt who work tirelessly to bring you the best shopping experience
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 text-center">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                />
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{member.name}</h3>
                <p className="text-blue-600 font-medium mb-3">{member.role}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mission Statement */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <blockquote className="text-xl text-gray-700 italic leading-relaxed mb-8">
            "To democratize access to quality products by creating a platform that connects customers 
            with the things they need and love, while supporting businesses of all sizes to reach their audience."
          </blockquote>
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 rounded-lg text-white">
            <h3 className="text-2xl font-bold mb-4">Join Our Journey</h3>
            <p className="text-blue-100 mb-6">
              Be part of our story. Whether you're shopping for yourself or building a business, 
              we're here to support your goals and dreams.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Start Shopping
              </Link>
              <Link
                to="/contact"
                className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter Signup */}
      <div className="py-16 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Stay Connected</h2>
          <p className="text-gray-300 mb-8">
            Get the latest updates on new products, exclusive deals, and company news
          </p>
          
          <div className="max-w-md mx-auto">
            <div className="flex gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                Subscribe
              </button>
            </div>
            <p className="text-gray-400 text-sm mt-3">
              We respect your privacy. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
