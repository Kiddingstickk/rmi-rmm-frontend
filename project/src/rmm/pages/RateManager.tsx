import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ResponsiveNavbar from '../components/Navbar/navbar';
import { useAuth } from '../../rmi/lib/useAuth';
import { createManager, submitManagerReview } from '../lib/managers';
import { getDepartments, createDepartment } from '../lib/department';
import { getCompanies, createCompany } from '../lib/company';
import { findOrCreateBranch, getBranches } from '../lib/branch';

const RATE_MANAGER_DRAFT_KEY = 'rmm.pendingManagerDraft';

type DimensionRatingProps = {
  label: string;
  value: number;
  onChange: (val: number) => void;
};

const DimensionRating: React.FC<DimensionRatingProps> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-800 mb-1">{label}</label>
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={`text-lg leading-none transition-colors ${
            star <= value ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-200'
          }`}
          aria-label={`Rate ${label} ${star} out of 5`}
        >
          ★
        </button>
      ))}
      <span className="text-[11px] text-gray-500 ml-1">{value} stars</span>
    </div>
  </div>
);

const RateManager = () => {
  const { isLoggedIn, logout, isReady } = useAuth();
  const navigate = useNavigate();

  const [branchCity, setBranchCity] = useState('');
  const [branchLocation, setBranchLocation] = useState('');
  const [branchId, setBranchId] = useState('');

  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [departmentSuggestions, setDepartmentSuggestions] = useState([]);
  const [rating, setRating] = useState(0);
  const [leadership, setLeadership] = useState(0);
  const [communication, setCommunication] = useState(0);
  const [teamwork, setTeamwork] = useState(0);
  const [empathy, setEmpathy] = useState(0);
  const [fairness, setFairness] = useState(0);
  const [reviewLeadership, setReviewLeadership] = useState('');
  const [reviewCommunicationText, setReviewCommunicationText] = useState('');
  const [reviewSupport, setReviewSupport] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [companySuggestions, setCompanySuggestions] = useState([]);
  const [branchSuggestions, setBranchSuggestions] = useState<
    { _id: string; name: string; city: string; location?: string }[]
  >([]);

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  //const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [draftRestored, setDraftRestored] = useState(false);
  const autoSubmitAttempted = useRef(false);

  useEffect(() => {
    const savedDraft = sessionStorage.getItem(RATE_MANAGER_DRAFT_KEY);

    if (!savedDraft) {
      setDraftRestored(true);
      return;
    }

    try {
      const draft = JSON.parse(savedDraft);

      setBranchCity(draft.branchCity || '');
      setBranchLocation(draft.branchLocation || '');
      setBranchId(draft.branchId || '');

      setName(draft.name || '');
      setPosition(draft.position || '');

      setDepartmentName(draft.departmentName || '');
      setDepartmentId(draft.departmentId || '');

      setRating(draft.rating || 0);
      setLeadership(draft.leadership || 0);
      setCommunication(draft.communication || 0);
      setTeamwork(draft.teamwork || 0);
      setEmpathy(draft.empathy || 0);
      setFairness(draft.fairness || 0);

      setReviewLeadership(draft.reviewLeadership || '');
      setReviewCommunicationText(draft.reviewCommunicationText || '');
      setReviewSupport(draft.reviewSupport || '');
      setReviewText(draft.reviewText || '');

      setCompanyName(draft.companyName || '');
      setCompanyId(draft.companyId || '');

      setMessage('Your saved review has been restored.');
      setDraftRestored(true);
    } catch (error) {
      console.error('Failed to restore Rate Manager draft:', error);
      sessionStorage.removeItem(RATE_MANAGER_DRAFT_KEY);
      setDraftRestored(true);
    }
  }, []);

  useEffect(() => {
    if (!departmentName.trim()) return setDepartmentSuggestions([]);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await getDepartments(departmentName);
        setDepartmentSuggestions(results || []);
      } catch (err) {
        console.error('Failed to fetch departments:', err);
      }
    }, 300);
  }, [departmentName]);

  useEffect(() => {
    if (!companyName.trim()) return setCompanySuggestions([]);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await getCompanies(companyName);
        setCompanySuggestions(results || []);
      } catch (err) {
        console.error('Failed to fetch companies:', err);
      }
    }, 300);
  }, [companyName]);

  useEffect(() => {
    if (!branchCity.trim()) return setBranchSuggestions([]);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      try {
        const query = `${branchCity}`.trim();
        const results = await getBranches(query);
        setBranchSuggestions(results || []);
      } catch (err) {
        console.error('Failed to fetch branches:', err);
      }
    }, 300);
  }, [branchCity, companyId]);

  const handleDepartmentSelect = (dept: any) => {
    setDepartmentName(dept.name);
    setDepartmentId(dept._id);
    setDepartmentSuggestions([]);
  };

  // This function contains the actual submission sequence.
  const submitReview = useCallback(async () => {
    try {
      setLoading(true);

      let deptId = departmentId;
      if (!deptId && departmentName.trim()) {
        const newDept = await createDepartment({ name: departmentName });
        deptId = newDept._id;
      }

      let compId = companyId;
      if (!compId) {
        const newCompany = await createCompany({ name: companyName });
        console.log('[Submit] Created company:', newCompany);

        if (!newCompany?._id) throw new Error('Company creation failed');
        compId = newCompany._id;
      }

      let branch;
      if (branchId) {
        branch = branchSuggestions.find((b) => b._id === branchId);
        console.log('[Submit] Using selected branch:', branch);

        if (!branch) {
          console.warn('[Submit] Branch not found. Falling back to findOrCreateBranch.');

          branch = await findOrCreateBranch(compId, branchCity, branchLocation);
          if (!branch?._id) throw new Error('Branch creation failed');

          setBranchId(branch._id);
        }
      } else {
        branch = await findOrCreateBranch(compId, branchCity, branchLocation);
        console.log('[Submit] Created branch:', branch);

        if (!branch?._id) throw new Error('Branch creation failed');
        setBranchId(branch._id);
      }

      const managerPayload: any = {
        name,
        position,
        branchId: branch._id,
        company: compId,
      };

      if (deptId) {
        managerPayload.departmentId = deptId;
      }

      console.log('[Submit] Manager payload:', managerPayload);

      const manager = await createManager(managerPayload);
      console.log('[Submit] Created manager:', manager);

      if (!manager?._id) throw new Error('Manager creation failed');

      await submitManagerReview({
        managerId: manager._id,
        rating,
        leadership,
        communication,
        teamwork,
        empathy,
        fairness,
        reviewText,
        reviewLeadership,
        reviewCommunicationText,
        reviewSupport,
        anonymous: true,
      });

      // Remove the draft only after successful review submission.
      sessionStorage.removeItem(RATE_MANAGER_DRAFT_KEY);

      setMessage('Submitted successfully!');

      const slug = manager.name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '');

      navigate(`/management/managers/${slug}/${manager._id}`);
    } catch (err) {
      console.error(err);
      setMessage('Submission failed. Try again.');
    } finally {
      setLoading(false);
    }
  }, [
    departmentId,
    departmentName,
    companyId,
    companyName,
    branchId,
    branchSuggestions,
    branchCity,
    branchLocation,
    name,
    position,
    rating,
    leadership,
    communication,
    teamwork,
    empathy,
    fairness,
    reviewText,
    reviewLeadership,
    reviewCommunicationText,
    reviewSupport,
    navigate,
  ]);

  // This handles a normal manual form submission.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !position || !reviewText || rating < 1) {
      setMessage('Please complete all required fields and provide a rating.');
      return;
    }

    // If logged out, save the draft and redirect to sign in.
    if (!isLoggedIn) {
      const draft = {
        branchCity,
        branchLocation,
        branchId,
        name,
        position,
        departmentName,
        departmentId,
        rating,
        leadership,
        communication,
        teamwork,
        empathy,
        fairness,
        reviewLeadership,
        reviewCommunicationText,
        reviewSupport,
        reviewText,
        companyName,
        companyId,
      };

      sessionStorage.setItem(RATE_MANAGER_DRAFT_KEY, JSON.stringify(draft));

      navigate('/signin', {
        state: {
          from: {
            pathname: '/rate-manager',
          },
        },
      });

      return;
    }

    await submitReview();
  };

  // Automatically submit the restored draft after login.
  useEffect(() => {
    const savedDraft = sessionStorage.getItem(RATE_MANAGER_DRAFT_KEY);

    if (
      !draftRestored ||
      !isReady ||
      !isLoggedIn ||
      !savedDraft ||
      autoSubmitAttempted.current
    ) {
      return;
    }

    autoSubmitAttempted.current = true;
    void submitReview();
  }, [draftRestored, isReady, isLoggedIn, submitReview]);

  const StarRating = () => (
    <div className="flex items-center gap-1.5 text-2xl sm:text-3xl mt-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => setRating(star)}
          className={`transition-colors ${
            star <= rating ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-200'
          }`}
          aria-label={`Overall rating ${star} out of 5`}
        >
          ★
        </button>
      ))}
      {rating > 0 && (
        <span className="text-xs font-semibold text-[#6b5221] ml-2">{rating} / 5 stars</span>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex flex-col">
      <ResponsiveNavbar isLoggedIn={isLoggedIn} onLogout={logout} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-12">
        {/* Page Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
            Rate Your Manager
          </h1>
          <p className="text-sm sm:text-base italic text-gray-600 mt-1.5">
            Let the world know about your manager — safely and completely anonymously.
          </p>
        </div>

        {/* 100% Anonymous Review Guarantee Banner */}
        <div className="bg-white border border-blue-100 rounded-xl shadow-sm p-4 sm:p-5 mb-6 grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          <div className="lg:col-span-2 bg-[#eff5fc] border border-blue-100 rounded-lg p-3.5 sm:p-4">
            <div className="flex items-center gap-2 text-[#213A6B] font-bold text-xs sm:text-sm uppercase tracking-wide mb-1">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <span>100% Anonymous Review Guarantee</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Your name, email, and account details are kept strictly confidential and{' '}
              <span className="font-semibold text-[#6b5221]">never revealed</span> anywhere on this
              website. Reviews are published with zero identifying info attached.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 sm:p-4">
            <p className="text-xs font-bold text-gray-800 mb-1">Review Preview</p>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 rounded-md px-2.5 py-1.5 w-full">
              <svg className="w-3.5 h-3.5 text-[#213A6B] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              <span>Published as: Completely Anonymous Submission</span>
            </div>
          </div>
        </div>

        {/* Main Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 sm:p-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Columns: Inputs & Ratings */}
            <div className="lg:col-span-2 space-y-5">
              {/* Row 1: Manager Name & Position */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-800 mb-1.5">
                    Manager Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Darius Ford"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-800 mb-1.5">
                    Position
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Operations Manager"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
                    required
                  />
                </div>
              </div>

              {/* Row 2: Company Name & Branch City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-xs font-bold text-gray-800 mb-1.5">
                    Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Acme Corp"
                    value={companyName}
                    onChange={(e) => {
                      setCompanyName(e.target.value);
                      setCompanyId('');
                    }}
                    className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
                    required
                  />
                  {companySuggestions.length > 0 && (
                    <ul className="absolute z-20 w-full bg-white border border-gray-200 rounded-md shadow-md mt-1 max-h-40 overflow-y-auto">
                      {companySuggestions.map((comp: any) => (
                        <li
                          key={comp._id}
                          onClick={() => {
                            setCompanyName(comp.name);
                            setCompanyId(comp._id);
                            setCompanySuggestions([]);
                          }}
                          className="px-4 py-2 hover:bg-slate-100 cursor-pointer text-sm"
                        >
                          {comp.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-xs font-bold text-gray-800 mb-1.5">
                    Branch City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Los Angeles"
                    value={branchCity}
                    onChange={(e) => {
                      const input = e.target.value;
                      setBranchCity(input);

                      const matchedBranch = branchSuggestions.find(
                        (b) => b.city.toLowerCase() === input.trim().toLowerCase()
                      );

                      if (!matchedBranch) {
                        setBranchId('');
                      }
                    }}
                    className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
                    required
                  />
                  {branchSuggestions.length > 0 && (
                    <ul className="absolute z-20 w-full bg-white border border-gray-200 rounded-md shadow-md mt-1 max-h-40 overflow-y-auto">
                      {branchSuggestions.map((branch: any) => (
                        <li
                          key={branch._id}
                          onClick={() => {
                            setBranchCity(branch.city);
                            setBranchLocation('');
                            setBranchId(branch._id);
                            setBranchSuggestions([]);
                          }}
                          className="px-4 py-2 hover:bg-slate-100 cursor-pointer text-sm"
                        >
                          {branch.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Specific Branch Location */}
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                  Specific Branch Location <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Downtown Office"
                  value={branchLocation}
                  onChange={(e) => setBranchLocation(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
                />
              </div>

              {/* Overall Rating */}
              <div className="pt-1">
                <label className="block text-xs font-bold text-gray-800">
                  Overall Rating
                </label>
                <StarRating />
              </div>

              {/* Dimension Ratings Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-2 border-t border-gray-100">
                <DimensionRating label="Leadership" value={leadership} onChange={setLeadership} />
                <DimensionRating label="Communication" value={communication} onChange={setCommunication} />
                <DimensionRating label="Teamwork" value={teamwork} onChange={setTeamwork} />
                <DimensionRating label="Empathy" value={empathy} onChange={setEmpathy} />
                <DimensionRating label="Fairness" value={fairness} onChange={setFairness} />
              </div>
            </div>

            {/* Right Column: Identity Protection & Live Preview */}
            <div className="space-y-4">
              <div className="bg-[#eff5fc] border border-blue-100 rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-white border border-blue-200 flex items-center justify-center shrink-0 text-[#213A6B]">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#213A6B] mb-2">
                      Your Identity Is Protected
                    </h2>
                    <ul className="space-y-1 text-xs text-slate-700">
                      <li>✓ 100% Anonymous</li>
                      <li>✓ Email &amp; name strictly hidden</li>
                      <li>✓ No public profiles for reviewers</li>
                      <li>✓ Verified user authenticity only</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Live Preview Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 relative">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-yellow-400 text-sm">★</span>
                    <span className="text-xs font-bold text-gray-900">
                      {rating > 0 ? `${rating}.0` : '0.0'}
                    </span>
                    <span className="text-[11px] text-gray-500 ml-1">Anonymous Submission</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-600 mb-2">
                  <span>Leadership {leadership}/5</span>
                  <span>Communication {communication}/5</span>
                </div>

                <p className="text-xs text-gray-700 italic line-clamp-3">
                  {reviewText.trim()
                    ? `"${reviewText.trim()}"`
                    : '"Your review will appear here without your name or email..."'}
                </p>

                <div className="mt-3 pt-2 border-t border-slate-200 flex justify-end">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#213A6B] border border-[#213A6B]/40 rounded px-2 py-0.5 bg-white">
                    No Identifying Info Shown
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Written Feedback Prompts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6 pt-6 border-t border-gray-100">
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">
                What’s one thing your manager did that showed strong (or weak) leadership?
              </label>
              <textarea
                value={reviewLeadership}
                onChange={(e) => setReviewLeadership(e.target.value)}
                rows={3}
                placeholder="Describe a moment that reflected strong or weak leadership..."
                className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">
                How clearly did your manager communicate goals or expectations?
              </label>
              <textarea
                value={reviewCommunicationText}
                onChange={(e) => setReviewCommunicationText(e.target.value)}
                rows={3}
                placeholder="Share how well goals or expectations were communicated..."
                className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">
                Did you feel supported in your role — why or why not?
              </label>
              <textarea
                value={reviewSupport}
                onChange={(e) => setReviewSupport(e.target.value)}
                rows={3}
                placeholder="Explain whether you felt supported, and why..."
                className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">
                Your Review <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={3}
                placeholder="Write your feedback about the manager..."
                className="w-full border border-gray-300 rounded-md px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#213A6B]/30 focus:border-[#213A6B]"
                required
              />
            </div>
          </div>

          {/* Feedback Message */}
          {message && (
            <div className="mt-5 text-center text-sm font-medium text-[#213A6B] bg-[#eff5fc] border border-blue-100 rounded-md py-2 px-4">
              {message}
            </div>
          )}

          {/* Submit Footer */}
          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-3">
              By submitting, your review will be published completely anonymously. Your name and
              email will never be visible to anyone.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#213A6B] hover:bg-[#192d54] disabled:opacity-60 text-white font-bold text-sm sm:text-base px-8 py-3 rounded-md transition-colors shadow-sm"
            >
              {loading ? 'Submitting...' : 'Submit Manager & Review (100% Anonymously)'}
            </button>
          </div>
        </form>
      </main>

      <footer className="text-center text-gray-500 text-xs py-6">
        Rate My Manager — Built for honest, anonymous workplace feedback.
      </footer>
    </div>
  );
};

export default RateManager;