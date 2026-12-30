//import { StrictMode } from "react";
//import { createRoot } from "react-dom/client";
//import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Routes, Route, Navigate , useLocation  } from "react-router-dom";
//import { Navigate } from 'react-router-dom';
import { useAuth } from "./rmi/lib/useAuth";
//import MascotLoader from './rmm/components/Loading/MascotLoader';
//import RmmLanding from './rmm/pages/RmmLanding';
//import LiquidLoader from './rmm/components/Loading/LiquidLoader';
import { LoadingProvider } from './rmm/components/Loading/LoadingContext';


// Import components
//import ExampleHomePage from "./rmi/screens/ExamplesHomePage";
import InterviewerList from './rmi/screens/ExamplesHomePage/interviewerlist';
import SearchResults from './rmi/screens/ExamplesHomePage/SearchResults'; 
import InterviewerProfile from './rmi/screens/ExamplesHomePage/InterviewerProfile';// Assuming the path is './screens/SearchResults'
import SignIn from './rmi/screens/ExamplesHomePage/SignIn';
import Register from './rmi/screens/ExamplesHomePage/Register';
import VerifyOtp from './rmi/screens/ExamplesHomePage/VerifyOTP';
import AddInterviewer from './rmi/screens/ExamplesHomePage/AddInterviewer';
import Profile from "./rmi/screens/ExamplesHomePage/Profile";
import MyReviews from './rmi/screens/ExamplesHomePage/MyReviews';
import ContactPage from './rmi/screens/ExamplesHomePage/ContactPage';
import AccountSettings from './rmi/screens/ExamplesHomePage/AccountsSettingPage';
import SavedInterviewers from "./rmi/screens/ExamplesHomePage/SavedInterviewers";
import SearchInterviewer from './rmi/screens/ExamplesHomePage/SearchInterviewer'; 
import RateInterviewer from './rmi/screens/ExamplesHomePage/RateInterviewer';






import RmmLanding from './rmm/pages/RmmLanding';
import ManagementHome from './rmm/pages/ManagementHome';
import DepartmentPage from './rmm/pages/DepartmentPage';
//import ManagerProfile from './rmm/pages/ManagerProfile';
import ManagerProfile, { type Manager } from './rmm/pages/ManagerProfile';
import RmmSearchResults from './rmm/pages/searchresults';
import SearchManager from './rmm/pages/SearchManager';
import RateManager from './rmm/pages/RateManager';
import OurTeam from './rmm/pages/OurTeam';
import PrivacyPolicy from './rmm/pages/PrivacyPolicy';
import TermsOfService from './rmm/pages/TermsOfService';
import CompanyProfile from "./rmm/pages/CompanyProfile";
import RateCompany from "./rmm/pages/RateCompany";
import AllCompanies from './rmm/pages/AllCompanies';
import ToxicWorkplaceBlog from "./rmm/pages/ToxicWorkplaceBlog";
import FindManager from './rmm/pages/FindManager';
import ManagerNotListed from "./rmm/pages/CreateManager";
import AccountLayout from './rmm/components/AccountLayout';




import CommunityFeed from "./community/pages/CommunityFeed";
import CommunityPostPage from "./community/pages/CommunityPostPage";
import CreatePostPage from "./community/pages/CreatePostPage";





// Tailwind CSS import (No need to change this)
//import "../tailwind.css";

const RateCompanyWrapper = () => {
  const { isLoggedIn, logout } = useAuth();
  return <RateCompany isLoggedIn={isLoggedIn} logout={logout} />;
};



const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { isLoggedIn, isReady } = useAuth();
  const location = useLocation();

  // Wait until the token has been checked
  if (!isReady) {
    return null;
  }

  // Redirect only after authentication has been checked
  if (!isLoggedIn) {
    return (
      <Navigate
        to="/signin"
        state={{ from: location }}
        replace
      />
    );
  }

  return children;
};



interface AppProps {
  initialManager?: Manager | null;
}

// App component that includes routes
const App = ({ initialManager = null }: AppProps) => {

  return (
    <LoadingProvider>
    <Routes>
        {/* Home Page Route*/} 
        <Route path="/" element={<RmmLanding />} />
        
      

        {/* Auth */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verifyotp" element={<VerifyOtp />} />
        
        <Route path="/interviewers/:id" element={<InterviewerProfile />} />
        {/*<Route path="/profile" element={<Profile />} />
        <Route path="/my-reviews" element={<MyReviews />} />
        <Route path="/saved" element = {<SavedInterviewers />}/>
        <Route path="/account-settings" element={<AccountSettings />} />*/}
        <Route path="/contact" element={<ContactPage />} />
        
        {/* Account Pages */}
        <Route element={<AccountLayout />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-reviews" element={<MyReviews />} />
          <Route path="/account-settings" element={<AccountSettings />} />
          <Route path="/saved" element={<SavedInterviewers />} />
        </Route>


        

        {/* Interviewer List Page Route */}
        <Route path="/interviewers" element={<InterviewerList />} />
        <Route path="/add-interviewer" element={<AddInterviewer />} />
        {/* Search Results Page Route (Dynamic route) */}
        <Route path="/search/:query" element={<SearchResults />} />
        <Route path="/search-interviewers" element={<SearchInterviewer />} />
        <Route path="/rate-interviewer" element={<RateInterviewer />} />



        {/* RMM Routes */}
       
        <Route path="/Home" element={<ManagementHome />} />
        <Route path="/management/departments/:name" element={<DepartmentPage />} />
        {/*<Route path="/management/managers/:name/:id" element={<ManagerProfile />} />*/}
        <Route path="/management/managers/:name/:id" element={<ManagerProfile initialManager={initialManager} />} />
        <Route path="/searchresults" element={<RmmSearchResults />} />
        <Route path="/search-managers" element={<SearchManager />} />
        {/*<Route path="/rate-manager" element={<ProtectedRoute><RateManager /></ProtectedRoute>}/>*/}
        <Route path="/rate-manager" element={<RateManager />} />
        <Route path="/team" element={<OurTeam />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/companies/:name/:id" element={<CompanyProfile />} />
        <Route
          path="/companies/:name/:id/rate-company"
          element={
            <ProtectedRoute>
              <RateCompanyWrapper />
            </ProtectedRoute>
          }
        />
        <Route path="/how-it-works/find-manager" element={<FindManager />} />
        <Route path="/All-Companies" element={<AllCompanies />} />
        <Route path = "/Toxic-Workplace-Blog" element = {<ToxicWorkplaceBlog/>}/>
        <Route path="/how-it-works/create-manager" element={<ManagerNotListed />} />


        {/* Community 
        <Route
          path="/community"
          element={
            <ProtectedRoute>
              <CommunityFeed />
            </ProtectedRoute>
          }
        />*/}
              

       {/* Community */}
        <Route
          path="/community"
          element={<CommunityFeed />}
        />

        <Route
          path="/community/create"
          element={
            <ProtectedRoute>
              <CreatePostPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/community/:postId"
          element={<CommunityPostPage />}
        />




    </Routes>
     </LoadingProvider>
  );
};

export default App;


// Render the app to the DOM
//createRoot(document.getElementById("app") as HTMLElement).render(
  //<StrictMode>
    //<App />
  //</StrictMode>
//);

