import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar/navbar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../rmi/lib/useAuth';
import { getLatestReviews, LatestReview } from '../lib/managers';

const RmmLanding = () => {
  const navigate = useNavigate();
  const { isLoggedIn, logout } = useAuth();
  const [latestReviews, setLatestReviews] = useState<LatestReview[]>([]);

  // Inject structured data without Helmet
  useEffect(() => {
    const jsonLd = document.createElement('script');
    jsonLd.setAttribute('type', 'application/ld+json');
    jsonLd.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Rate My Manager",
      "description":
        "Rate My Manager lets employees anonymously review managers and explore workplace leadership experiences across companies and industries.",
      "url": "https://ratemymanagement.com/",
      "author": {
        "@type": "Organization",
        "name": "Rate My Manager"
      }
    });
    document.head.appendChild(jsonLd);
    return () => {
      document.head.removeChild(jsonLd);
    };
  }, []);

  useEffect(() => {
    fetch('https://backend-p0ja.onrender.com/api/ping')
      .then(() => console.log('Backend warmed up'))
      .catch(() => console.log('Ping failed'));
  }, []);

  useEffect(() => {
    const fetchLatestReviews = async () => {
      const reviews = await getLatestReviews();
      setLatestReviews(reviews);
    };

    fetchLatestReviews();
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Navbar isLoggedIn={isLoggedIn} onLogout={logout} />

      {/* Hero Section — original framing & overlay, current text structure */}
      {/* Hero Section — slightly taller on mobile for breathing room */}
      <section
        className="relative bg-no-repeat bg-center bg-[length:155%_100%] sm:bg-cover text-[#223571e4] mt-[64px] pt-14 pb-16 sm:py-12 px-4 sm:px-6 overflow-hidden"
        style={{ backgroundImage: "url('/rmmbg.avif')" }}
      >
        <div className="absolute inset-0 bg-black/10 z-0" />

        <div className="relative z-10 max-w-5xl mx-auto text-center drop-shadow-[0_1px_8px_rgba(0,0,0,0.72)]">
          {/* 1. Biggest Title */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.06em] sm:tracking-[0.1em] scale-x-105 sm:scale-x-110 inline-block mb-3">
            RATE MY <span className="text-[#fffbf1]">MANAGER</span>
          </h1>

          <p className="block text-xl sm:text-3xl font-black tracking-wide text-[#fffbf1] text-center max-w-3xl mx-auto mb-1 leading-snug drop-shadow-none">
            100% ANONYMOUS
          </p>
          <br className="hidden sm:inline" />
          <p className="text-sm sm:text-lg font-extrabold text-[#fffbf1]  inline-block px-2.5 py-0.5 rounded max-w-3xl mx-auto mb-1.5 leading-snug drop-shadow-none">
            Your Identity Is Permanently Hidden. No Names. No Emails. No Nicknames.
          </p>

          {/* Desktop/tablet detail; dropped on mobile to avoid clutter */}
          <p className="hidden sm:block text-sm text-[#fffbf1]  max-w-2xl mx-auto mb-2.5 leading-snug">
            Login verifies real accounts to prevent spam, while your personal details never appear
            on any review.
          </p>

          {/* 3. Motto */}
          <p className="text-xs sm:text-base italic font-medium text-[#fffbf1]  mb-4">
            “Let the world know about your manager.”
          </p>

          {/* Original Button Colors */}
          <div className="flex justify-center gap-3 sm:gap-4 flex-wrap drop-shadow-none">
            <a
              href="/search-managers"
              className="bg-[#213A6B] hover:bg-[#1b3b70] text-white px-5 sm:px-6 py-2.5 rounded-md text-sm sm:text-base font-semibold transition-colors duration-200"
            >
              Search Managers
            </a>
            <a
              href="/rate-manager"
              className="bg-black hover:bg-gray-800 text-white px-5 sm:px-6 py-2.5 rounded-md text-sm sm:text-base font-semibold transition-colors duration-200"
            >
              Rate Now
            </a>
          </div>
        </div>
      </section>

      {/* How We Protect Your Anonymity Strip — visible & side-by-side on mobile & desktop */}
      <section className="bg-slate-50 border-y border-slate-200 py-3 sm:py-4 px-2 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#213A6B] mb-2.5 sm:mb-3">
            How We Protect Your Anonymity
          </h2>

          <div className="grid grid-cols-3 gap-2 sm:gap-5">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#213A6B]/10 text-[#213A6B] flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-[10px] sm:text-sm font-bold text-gray-900 leading-tight">
                  Verified Login, Zero Exposure
                </h3>
                <p className="text-[9.5px] sm:text-xs text-gray-600 leading-tight sm:leading-snug mt-0.5 line-clamp-3">
                  Accounts stop spam; name and email never show.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#213A6B]/10 text-[#213A6B] flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-[10px] sm:text-sm font-bold text-gray-900 leading-tight">
                  Identity-Free Reviews
                </h3>
                <p className="text-[9.5px] sm:text-xs text-gray-600 leading-tight sm:leading-snug mt-0.5 line-clamp-3">
                  No names, nicknames, or usernames on reviews.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#213A6B]/10 text-[#213A6B] flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-[10px] sm:text-sm font-bold text-gray-900 leading-tight">
                  Private by Design
                </h3>
                <p className="text-[9.5px] sm:text-xs text-gray-600 leading-tight sm:leading-snug mt-0.5 line-clamp-3">
                  No public link between account and review.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Reviews — original clean cards & tight top padding */}
      <section className="pt-10 sm:pt-12 pb-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2 sm:mb-3">
              Latest Manager Reviews
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              See what professionals are saying about their workplace managers.
            </p>
          </div>

          {latestReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestReviews.slice(0, 6).map((review) => (
                <div
                  key={review._id}
                  className="bg-gray-50 border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col"
                >
                  {/* Manager */}
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-gray-800">
                      {review.managerId.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {review.managerId.position}
                      {review.managerId.company?.name &&
                        ` · ${review.managerId.company.name}`}
                    </p>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={
                            star <= review.rating
                              ? 'text-yellow-400 text-lg'
                              : 'text-gray-300 text-lg'
                          }
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-gray-700">
                      {review.rating}/5
                    </span>
                  </div>

                  {/* Review */}
                  {review.reviewText && (
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-5 flex-1">
                      "{review.reviewText}"
                    </p>
                  )}

                  {/* View Manager */}
                  <button
                    onClick={() =>
                      navigate(
                        `/management/managers/${review.managerId.name
                          .toLowerCase()
                          .trim()
                          .replace(/\s+/g, '-')
                          .replace(/[^a-z0-9-]/g, '')}/${review.managerId._id}`
                      )
                    }
                    className="mt-5 self-start text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    View Manager →
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-500">No reviews available yet.</p>
            </div>
          )}

          {/* Search CTA */}
          {latestReviews.length > 0 && (
            <div className="text-center mt-10">
              <button
                onClick={() => navigate('/search-managers')}
                className="bg-[#213A6B] hover:bg-gray-800 text-white px-6 py-3 rounded-md font-semibold transition-colors"
              >
                Explore Managers
              </button>
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-10 text-gray-800">How it Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="bg-white shadow-sm p-6 rounded-lg flex flex-col justify-center items-center">
              <img src="/webpic.png" alt="Search feature" className="w-14 h-14 mb-4" />
              <p className="text-gray-700 font-medium text-sm sm:text-base">
                Search by name or company to find your manager.
              </p>
            </div>
            <div className="bg-white shadow-sm p-6 rounded-lg flex flex-col justify-center items-center">
              <img src="/pencil.png" alt="Position entry" className="w-14 h-14 mb-4" />
              <p className="text-gray-700 font-medium text-sm sm:text-base">
                Manager not listed? Create a new profile to rate.
              </p>
            </div>
            <div className="bg-white shadow-sm p-6 rounded-lg flex flex-col justify-center items-center">
              <img src="/likedislike.png" alt="Review rating" className="w-14 h-14 mb-4" />
              <p className="text-gray-700 font-medium text-sm sm:text-base">
                Rate your manager and share your experience.
              </p>
            </div>
            <div className="bg-white shadow-sm p-6 rounded-lg flex flex-col justify-center items-center">
              <img src="/detective.png" alt="Anonymous share" className="w-14 h-14 mb-4" />
              <p className="text-gray-700 font-medium text-sm sm:text-base">
                Your review is posted anonymously.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Rate Your Manager */}
      <section className="py-16 px-6 max-w-3xl mx-auto text-gray-800">
        <h2 className="text-3xl font-bold mb-10 text-center">Why Rate Your Manager?</h2>
        <div className="grid grid-cols-1 gap-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-2">Empower Others</h3>
            <p className="text-sm text-gray-600">
              Your experience can be a guiding light for someone else. By sharing your story, you
              help others avoid toxic environments, recognize great leadership, and make smarter
              career choices. Every review contributes to a more informed and supportive
              professional community.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-2">Promote Transparency</h3>
            <p className="text-sm text-gray-600">
              Honest feedback is the foundation of accountability. When managers know their actions
              are visible, they’re more likely to lead with integrity. Your review helps build a
              culture where transparency isn’t just encouraged — it’s expected.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-2">Safe &amp; Anonymous</h3>
            <p className="text-sm text-gray-600">
              We understand the risks of speaking up. That’s why Rate My Manager is designed to
              protect your identity while amplifying your voice. You can share openly without fear of
              retaliation, knowing your privacy is our top priority.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-2">Built for All Industries</h3>
            <p className="text-sm text-gray-600">
              Whether you're in tech, hospitality, healthcare, education, or retail — leadership
              matters. Our platform is built to support feedback across all sectors, helping
              professionals everywhere hold their managers to a higher standard.
            </p>
          </div>
        </div>
        <div className="text-center mt-10">
          <a
            href="/rate-manager"
            className="inline-block bg-[#213A6B] hover:bg-gray-800 text-white px-6 py-3 rounded-md font-semibold"
          >
            Rate a Manager
          </a>
        </div>
      </section>

      {/* Our Mission */}
      <section className="py-16 px-6 bg-gray-100 text-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
          <p className="text-base leading-relaxed mb-4">
            At Rate My Manager, we believe that transparency leads to better workplaces. Our
            mission is to empower employees to share their experiences with leadership in a safe,
            anonymous, and constructive way. We aim to foster a culture where feedback is valued,
            and leadership is held to a higher standard.
          </p>
          <p className="text-base leading-relaxed mb-4">
            We are not just a review platform — we are a movement toward fairness, accountability,
            and growth. By giving professionals a voice, we help companies identify strengths and
            areas for improvement in their management practices.
          </p>
          <p className="text-base leading-relaxed">
            Want to learn more about the people behind this mission?
            <a href="/team" className="text-blue-600 hover:underline ml-1">
              Meet our team
            </a>
            .
          </p>
        </div>
      </section>

      <footer
        className="relative text-gray-300 py-12 px-6 bg-[#213A6B] bg-cover bg-center md:bg-center"
        style={{
          backgroundImage: "url('/footer.png')",
          backgroundPosition: 'center center'
        }}
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About Section */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Rate My Manager</h3>
            <p className="text-sm leading-relaxed">
              Empowering professionals to share honest feedback about workplace leadership.
              Transparency starts with your voice.
            </p>
          </div>

          {/* Navigation Links */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Explore</h3>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <a href="/search-managers" className="hover:underline">
                  Search Managers
                </a>
              </li>
              <li>
                <a href="/rate-manager" className="hover:underline">
                  Rate a Manager
                </a>
              </li>
              <li>
                <a href="/contact" className="hover:underline">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="/team" className="hover:underline">
                  Our Team
                </a>
              </li>
              <li>
                <a href="/privacy" className="hover:underline">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:underline">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/faq" className="hover:underline">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Get in Touch</h3>
            <p className="text-sm">Email: support@ratemymanagement.com</p>
            <p className="text-sm mt-2">© {new Date().getFullYear()} Rate My Management</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RmmLanding;