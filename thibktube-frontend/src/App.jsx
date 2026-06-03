import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";

import { GoogleOAuthProvider } from "@react-oauth/google";

// Pages
import UserDashboard from "./pages/UserDashboard";
import Layout from "./pages/Layout";
import Home from "./pages/Home";
import History from "./pages/History";
import CommonSubscribers from "./pages/CommonSubscribers";
import WatchLater from "./pages/WatchLater";
import Learning from "./pages/Learning";
import Quiz from "./pages/Quiz";
import QuizShow from "./pages/QuizShow";
import Dashboard from "./pages/Dashboard";
import LearningPath from "./pages/LearningPath";
import Categories from "./pages/Categories";
import Watch from "./pages/Watch";

// Dashboard Components
import UserHome from "./components/UserHome";
import MyVideos from "./components/MyVideos";
import UploadVideo from "./components/UploadVideo";
import CreateChannel from "./components/CreateChannel";
import EditChannel from "./components/EditChannel";

// Components
import Login from "./components/Login";
import Register from "./components/Register";
import Analytics from "./pages/Analytics";
import ChannelPage from "./pages/ChannelPage";
import EditVideo from "./components/EditVideo";
import CodingPlatformsPage from "./pages/CodingPlatformsPage";
import CodingPage from "./pages/CodingPage";
import MySubscriber from "./pages/MySubscriber";

export default function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  useEffect(() => {
    const status = localStorage.getItem("isLoggedIn");
    if (status === "true") {
      setIsLoggedIn(true);
    }
  }, []);

  return (
    <GoogleOAuthProvider clientId="765567170737-m8sogimpr5t550l8r4kahcbsa3ai80fs.apps.googleusercontent.com">
      <BrowserRouter>
        {/*  Modals */}
        <Login
          isOpen={isLoginOpen}
          close={() => setIsLoginOpen(false)}
          setIsLoggedIn={setIsLoggedIn}
          openRegister={() => setIsRegisterOpen(true)}
        />

        <Register
          isOpen={isRegisterOpen}
          close={() => setIsRegisterOpen(false)}
        />

        <Routes>
          {/*  NORMAL APP (WITH SIDEBAR) */}
          <Route
            path="/"
            element={
              <Layout
                isLoggedIn={isLoggedIn}
                setIsLoggedIn={setIsLoggedIn}
                setIsLoginOpen={setIsLoginOpen}
                setIsRegisterOpen={setIsRegisterOpen}
              />
            }
          >
            <Route index element={<Home />} />
            <Route path="watch/:id" element={<Watch />} />
            <Route path="history" element={<History />} />
            <Route path="subscriptions" element={<CommonSubscribers />} />
            <Route path="watch-later" element={<WatchLater />} />
            <Route path="learning" element={<Learning />} />

            <Route path="/channel/:id" element={<ChannelPage />} />

            <Route path="quiz/:id" element={<Quiz />} />
            <Route path="quizshow" element={<QuizShow />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="learning-path" element={<LearningPath />} />
            <Route path="categories" element={<Categories />} />
            <Route path="edit-channel" element={<EditChannel />} />

            <Route path="codingpage" element={<CodingPlatformsPage />} />

            <Route path="coding" element={<CodingPage />} />
          </Route>

          {/* USER DASHBOARD (NO COMMON SIDEBAR) */}
          <Route
            path="/user-dashboard"
            element={
              isLoggedIn ? (
                <UserDashboard
                  isLoggedIn={isLoggedIn}
                  setIsLoggedIn={setIsLoggedIn}
                  setIsLoginOpen={setIsLoginOpen}
                  setIsRegisterOpen={setIsRegisterOpen}
                />
              ) : (
                <Home />
              )
            }
          >
            <Route index element={<UserHome />} />
            <Route path="create-channel" element={<CreateChannel />} />
            <Route path="my-videos" element={<MyVideos />} />
            <Route path="upload" element={<UploadVideo />} />

            <Route path="edit-video/:id" element={<EditVideo />} />

            <Route path="subscribers" element={<MySubscriber />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="history" element={<p>🕒 Watch History</p>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}
