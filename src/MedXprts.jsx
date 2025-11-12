import React, { useState, useEffect } from 'react';
import { Plus, Target, Heart, DollarSign, CheckCircle, FileText, LogOut, User, Save } from 'lucide-react';
import { login, signup, logout, getCurrentUser } from './services/authService';

export default function MedXprtsHomepage() {
  const [activeTab, setActiveTab] = useState('Homepage');
  const [selectedNav, setSelectedNav] = useState('Key Wireframes');
  const [showLogin, setShowLogin] = useState(false);
  const [showPDF, setShowPDF] = useState(false);
  const [activeFeature, setActiveFeature] = useState('Cost Analysis');
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [counter, setCounter] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
      if (user.counter !== undefined) {
        setCounter(user.counter);
      }
    }
  }, []);

  const navTabs = ['User Roles', 'Sitemap & Flows', 'Key Wireframes', 'User Journeys'];
  const screenTabs = ['Homepage', 'Registration', 'Client Dashboard', 'New Case Form', 'Case Details', 'Admin Queue'];

  const handleButtonClick = (buttonName) => {
    if (buttonName === 'View Sample PDF') {
      setShowPDF(true);
    } else if (buttonName === 'Login') {
      setIsSignupMode(false);
      setShowLogin(true);
      setAuthError('');
      setAuthSuccess('');
      setFormData({ email: '', password: '', name: '' });
    } else if (buttonName === 'Get Started') {
      setIsSignupMode(true);
      setShowLogin(true);
      setAuthError('');
      setAuthSuccess('');
      setFormData({ email: '', password: '', name: '' });
    } else if (buttonName === 'Life Care Plan Learn More') {
      setActiveTab('Life Care Plan Details');
    } else {
      alert(`${buttonName} clicked!`);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (isSignupMode) {
      const result = await signup(formData.email, formData.password, formData.name);
      if (result.success) {
        setAuthSuccess(result.message);
        setCurrentUser(result.user);
        setTimeout(() => {
          setShowLogin(false);
          setFormData({ email: '', password: '', name: '' });
        }, 1000);
      } else {
        setAuthError(result.message);
      }
    } else {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        const welcomeMsg = `👋 Welcome back, ${result.user.name || result.user.email}`;
        setAuthSuccess(welcomeMsg);
        setCurrentUser(result.user);
        localStorage.setItem('medxprts_current_user', JSON.stringify(result.user));
        if (result.user.counter !== undefined) {
          setCounter(result.user.counter);
        }
        setTimeout(() => {
          setShowLogin(false);
          setFormData({ email: '', password: '', name: '' });
        }, 1000);
        setTimeout(() => setAuthSuccess(''), 4000);
      } else {
        setAuthError(result.message);
      }
    }
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setAuthSuccess('Logged out successfully');
    setTimeout(() => {
      setAuthSuccess('');
    }, 2000);
  };

  const toggleAuthMode = () => {
    setIsSignupMode(!isSignupMode);
    setAuthError('');
    setAuthSuccess('');
    setFormData({ email: '', password: '', name: '' });
  };

  const handleSaveCounter = async () => {
    if (!currentUser) return;

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/auth/user/${currentUser.id}/counter`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ counter }),
        }
      );

      const data = await response.json();

      if (data.success) {
        const updatedUser = { ...currentUser, counter };
        setCurrentUser(updatedUser);
        localStorage.setItem('medxprts_current_user', JSON.stringify(updatedUser));
        setAuthSuccess('✅ Counter saved successfully!');
        setTimeout(() => setAuthSuccess(''), 3000);
      } else {
        setAuthError('Failed to save counter');
        setTimeout(() => setAuthError(''), 3000);
      }
    } catch (error) {
      console.error('Error saving counter:', error);
      setAuthError('Error saving counter');
      setTimeout(() => setAuthError(''), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-blue-700 rounded-xl flex items-center justify-center">
            <Plus className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">MedXprts</h1>
            <div className="text-sm text-gray-500 hidden sm:block">Expert Medical Legal Analysis</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600">Version 2.3</div>
          <div className="text-xs text-gray-500">Updated: Nov 11, 2025</div>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
            {navTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedNav(tab)}
                className={`flex-shrink-0 px-4 sm:px-6 py-3 font-medium transition-colors rounded-md ${
                  selectedNav === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-green-700 text-white rounded-lg p-6 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold mb-2">Key Screen Wireframes</h2>
          <p className="text-green-100 text-sm sm:text-base">Detailed wireframes for critical user interfaces</p>
        </div>

        {/* Screen Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {screenTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 sm:px-6 py-2 rounded-md font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sm:p-8">
          {activeTab === 'Life Care Plan Details' ? (
            <div>
              <button
                onClick={() => setActiveTab('Homepage')}
                className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
              >
                ← Back to Homepage
              </button>

              <div className="mb-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
                  <Heart className="text-red-500 w-12 h-12" />
                  <h1 className="text-2xl sm:text-4xl font-bold text-gray-900">Life Care Plan</h1>
                </div>
                <p className="text-base sm:text-xl text-gray-600">Comprehensive lifetime medical care and cost projections</p>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 sm:p-6 mb-8">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">What is a Life Care Plan?</h2>
                <p className="text-sm sm:text-base text-gray-700 mb-2">
                  A Life Care Plan (LCP) is a comprehensive, dynamic document that outlines the current and future medical needs,
                  associated costs, and services required for an individual who has experienced a catastrophic injury or chronic condition. Our expert team of medical professionals and legal consultants work together to create detailed, defensible life care plans that stand up to scrutiny in court.
                </p>
              </div>

              <div className="mb-8">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">What's Included</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: 'Medical Equipment & Supplies', desc: 'Wheelchairs, prosthetics, home modifications, and ongoing supplies' },
                    { title: 'Therapeutic Services', desc: 'Physical therapy, occupational therapy, speech therapy' },
                    { title: 'Physician Care', desc: 'Specialist visits, routine care, diagnostic testing' },
                    { title: 'Medications', desc: 'Current and projected pharmaceutical needs' },
                    { title: 'Home Care Services', desc: 'Nursing care, attendant care, homemaker services' },
                    { title: 'Future Surgeries', desc: 'Projected surgical interventions and procedures' },
                  ].map((it) => (
                    <div key={it.title} className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-bold text-gray-800 mb-2">✓ {it.title}</h3>
                      <p className="text-sm text-gray-600">{it.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4 sm:p-6 mb-8">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Our Process</h2>
                <div className="space-y-4">
                  {[
                    { n: '1', title: 'Medical Record Review', desc: 'Comprehensive analysis of all medical documentation' },
                    { n: '2', title: 'Expert Consultation', desc: 'Input from specialized physicians and medical professionals' },
                    { n: '3', title: 'Cost Analysis', desc: 'Detailed projection of lifetime medical costs' },
                    { n: '4', title: 'Report Generation', desc: 'Professional, court-ready documentation' },
                  ].map((step) => (
                    <div key={step.n} className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">{step.n}</div>
                      <div>
                        <h3 className="font-bold text-gray-800 mb-1">{step.title}</h3>
                        <p className="text-sm text-gray-600">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 sm:p-6 mb-8">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Estimated Turnaround Time</h2>
                <p className="text-2xl sm:text-3xl font-bold text-blue-600 mb-1">5-7 Business Days</p>
                <p className="text-sm text-gray-600">Rush services available upon request</p>
              </div>

              <div className="text-center">
                <button
                  onClick={() => handleButtonClick('Request Life Care Plan')}
                  className="px-6 sm:px-8 py-3 bg-blue-600 text-white rounded-lg font-bold text-base hover:bg-blue-700 transition-colors"
                >
                  Request a Life Care Plan
                </button>
                <p className="text-sm text-gray-500 mt-3">Contact us for custom pricing based on case complexity</p>
              </div>
            </div>
          ) : (
            <div>
              {/* Top nav / actions */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 pb-6 border-b gap-4">
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="w-12 h-12 bg-blue-700 rounded-lg flex items-center justify-center">
                    <Plus className="text-white w-6 h-6" />
                  </div>
                  <span className="text-xl font-bold text-gray-800">MedXprts</span>
                  <div className="flex gap-4 ml-0 md:ml-8 flex-wrap">
                    <button onClick={() => handleButtonClick('Services')} className="text-gray-600 hover:text-gray-800 text-sm">Services</button>
                    <button onClick={() => handleButtonClick('How it Works')} className="text-gray-600 hover:text-gray-800 text-sm">How it Works</button>
                    <button onClick={() => handleButtonClick('About')} className="text-gray-600 hover:text-gray-800 text-sm">About</button>
                    <button onClick={() => handleButtonClick('Contact')} className="text-gray-600 hover:text-gray-800 text-sm">Contact</button>
                  </div>
                </div>

                <div className="flex gap-3 items-center">
                  {currentUser ? (
                    <>
                      <div className="flex items-center gap-2 text-gray-700">
                        <User className="w-5 h-5" />
                        <span className="font-medium text-sm">{currentUser.name || currentUser.email}</span>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="px-4 py-2 border-2 border-red-600 text-red-600 rounded-md font-medium hover:bg-red-50 flex items-center gap-2 text-sm"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleButtonClick('Login')}
                        className="px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-md font-medium hover:bg-blue-50 text-sm"
                      >
                        Login
                      </button>
                      <button
                        onClick={() => handleButtonClick('Get Started')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 text-sm"
                      >
                        Get Started
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Hero */}
              <div className="bg-blue-50 rounded-lg p-6 sm:p-8 mb-8 text-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                  Expert Medical Legal Analysis for Law Firms
                </h1>
                <p className="text-lg sm:text-xl text-gray-600 mb-4">Powered by AI + Doctor Review</p>
                <p className="text-purple-600 font-medium mb-6 text-sm sm:text-base">
                  Medical Cost Projections • Life Care Plans • Expert Analysis
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
                  <button
                    onClick={() => handleButtonClick('Request Demo')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700"
                  >
                    Request Demo
                  </button>
                  <button
                    onClick={() => handleButtonClick('Learn More')}
                    className="px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-md font-medium hover:bg-blue-50"
                  >
                    Learn More
                  </button>
                </div>
                <div className="flex gap-4 justify-center text-sm text-gray-600 flex-wrap">
                  <span>✓ HIPAA Compliant</span>
                  <span>✓ Doctor Reviewed</span>
                  <span>✓ Fast Turnaround</span>
                  <span>✓ 4 Key Deliverables</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4 sm:p-8 mb-8">
                <h2 className="text-lg sm:text-2xl font-bold text-center mb-4 flex items-center justify-center gap-2">
                  <Target className="text-red-600" /> What Sets Us Apart
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { name: 'Futures', desc: 'Future medical needs projection' },
                    { name: 'Health Context', desc: 'Comprehensive analysis' },
                    { name: 'Cost Analysis', desc: 'Detailed projections' },
                    { name: 'Treatment Path', desc: 'Recommended plan' },
                  ].map((feature) => (
                    <div
                      key={feature.name}
                      onClick={() => setActiveFeature(feature.name)}
                      className={`rounded-lg p-4 text-center cursor-pointer transition-all border-2 ${
                        activeFeature === feature.name
                          ? 'bg-green-200 border-green-400 scale-[1.02]'
                          : 'bg-white border-transparent hover:bg-green-50'
                      }`}
                    >
                      <div className="font-bold text-gray-800 mb-1">
                        {feature.name === 'Cost Analysis' ? '💰 ' : ''}{feature.name}
                      </div>
                      <div className="text-sm text-gray-600">{feature.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6">Our Services</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <div className="border border-gray-300 rounded-lg p-4 sm:p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-blue-600 cursor-pointer">
                    <div className="text-yellow-500 text-4xl mb-3 flex justify-center">⚡</div>
                    <h3 className="font-bold text-center mb-2">Quick Projection</h3>
                    <p className="text-sm text-gray-600 text-center mb-2">Est: &lt; 60 Minutes*</p>
                    <p className="text-xs text-blue-600 text-center mb-3">*with instant payment</p>
                    <button
                      onClick={() => handleButtonClick('Quick Projection Learn More')}
                      className="text-blue-600 text-sm font-medium w-full hover:underline"
                    >
                      Learn More →
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-2">Pay-as-you-go</p>
                    <button
                      onClick={() => handleButtonClick('View Sample PDF')}
                      className="text-blue-600 text-sm font-medium w-full hover:underline mt-2"
                    >
                      View Sample PDF
                    </button>
                  </div>

                  <div className="border border-gray-300 rounded-lg p-4 sm:p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-blue-600 cursor-pointer">
                    <FileText className="text-blue-500 w-10 h-10 mx-auto mb-3" />
                    <h3 className="font-bold text-center mb-2">Record Review</h3>
                    <p className="text-sm text-gray-600 text-center mb-3">Est: 3-5 days</p>
                    <button
                      onClick={() => handleButtonClick('Record Review Learn More')}
                      className="text-blue-600 text-sm font-medium w-full hover:underline"
                    >
                      Learn More →
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-2">Private pricing</p>
                  </div>

                  <div className="border border-gray-300 rounded-lg p-4 sm:p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-blue-600 cursor-pointer">
                    <DollarSign className="text-yellow-500 w-10 h-10 mx-auto mb-3" />
                    <h3 className="font-bold text-center mb-2">Medical Cost Projection</h3>
                    <p className="text-sm text-gray-600 text-center mb-3">Est: 3-5 days</p>
                    <button
                      onClick={() => handleButtonClick('Medical Cost Learn More')}
                      className="text-blue-600 text-sm font-medium w-full hover:underline"
                    >
                      Learn More →
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-2">Private pricing</p>
                  </div>

                  <div className="border border-gray-300 rounded-lg p-4 sm:p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-blue-600 cursor-pointer">
                    <CheckCircle className="text-green-500 w-10 h-10 mx-auto mb-3" />
                    <h3 className="font-bold text-center mb-2">LCP Review</h3>
                    <p className="text-sm text-gray-600 text-center mb-3">Est: 2-3 days</p>
                    <button
                      onClick={() => handleButtonClick('LCP Review Learn More')}
                      className="text-blue-600 text-sm font-medium w-full hover:underline"
                    >
                      Learn More →
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-2">Private pricing</p>
                  </div>

                  <div className="border border-gray-300 rounded-lg p-4 sm:p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-blue-600 cursor-pointer">
                    <Heart className="text-red-500 w-10 h-10 mx-auto mb-3" />
                    <h3 className="font-bold text-center mb-2">Life Care Plan</h3>
                    <p className="text-sm text-gray-600 text-center mb-3">Est: 5-7 days</p>
                    <button
                      onClick={() => handleButtonClick('Life Care Plan Learn More')}
                      className="text-blue-600 text-sm font-medium w-full hover:underline"
                    >
                      Learn More →
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-2">Private pricing</p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 rounded-lg p-4 sm:p-6 text-center border border-yellow-200">
                <Target className="text-orange-600 w-12 h-12 mx-auto mb-2" />
                <h3 className="font-bold text-gray-800 mb-4">Interactive Wireframe System</h3>
                {currentUser ? (
                  <div className="flex flex-col items-center justify-center gap-4">
                    <div className="flex items-center gap-6">
                      <button
                        onClick={() => setCounter((prev) => Math.max(0, prev - 1))}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-lg font-bold"
                      >
                        –
                      </button>

                      <div className="text-2xl sm:text-3xl font-bold text-gray-800 w-16 text-center">
                        {counter}
                      </div>

                      <button
                        onClick={() => setCounter((prev) => prev + 1)}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 text-lg font-bold"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => handleSaveCounter()}
                      className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors"
                    >
                      <Save className="inline-block mr-1" /> Save Counter
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-600 mt-2">Login to use the counter</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PDF Modal */}
      {showPDF && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl h-[80vh] relative overflow-hidden">
            <button
              onClick={() => setShowPDF(false)}
              className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 z-10"
            >
              ✕ Close
            </button>
            <iframe
              src="/sample.pdf"
              title="Sample PDF"
              className="w-full h-full rounded-b-lg"
            />
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
            <button
              onClick={() => {
                setShowLogin(false);
                setAuthError('');
                setAuthSuccess('');
                setFormData({ email: '', password: '', name: '' });
              }}
              className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
            >
              ✕
            </button>

            <h2 className="text-xl sm:text-2xl font-bold text-center text-blue-700 mb-6">
              {isSignupMode ? 'Sign Up for MedXprts' : 'Login to MedXprts'}
            </h2>

            {authError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
                {authError}
              </div>
            )}

            {authSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md text-sm">
                {authSuccess}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {isSignupMode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    placeholder="John Doe"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  placeholder="••••••••"
                  minLength={isSignupMode ? 6 : undefined}
                />
                {isSignupMode && (
                  <p className="text-xs text-gray-500 mt-1">Password must be at least 6 characters</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-md font-medium hover:bg-blue-700 transition-colors"
              >
                {isSignupMode ? 'Sign Up' : 'Login'}
              </button>

              <p className="text-center text-sm text-gray-500 mt-2">
                {isSignupMode ? 'Already have an account? ' : "Don't have an account? "}
                <span
                  onClick={toggleAuthMode}
                  className="text-blue-600 hover:underline cursor-pointer"
                >
                  {isSignupMode ? 'Login' : 'Sign up'}
                </span>
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {authSuccess && !showLogin && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 sm:px-6 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium text-sm sm:text-base">{authSuccess}</span>
        </div>
      )}
    </div>
  );
}
