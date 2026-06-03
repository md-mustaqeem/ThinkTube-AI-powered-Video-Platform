import { Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import AskAI from "../components/AskAI";

export default function Layout({
  isLoggedIn,
  setIsLoggedIn,
  setIsLoginOpen,
  setIsRegisterOpen,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const location = useLocation();
  const isUserDashboard = location.pathname.startsWith("/user-dashboard");

  return (
    <div className="bg-black text-white min-h-screen">
      <Navbar
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        openLogin={() => setIsLoginOpen(true)}
        openRegister={() => setIsRegisterOpen(true)}
        isLoggedIn={isLoggedIn}
        setIsLoggedIn={setIsLoggedIn}
      />

      {!isUserDashboard && <Sidebar isOpen={isSidebarOpen} />}

      <div
        className={`transition-all duration-300 ${
          isSidebarOpen && !isUserDashboard ? "ml-64" : "ml-0"
        }`}
      >
        <Outlet />
      </div>
      <AskAI />
    </div>
  );
}
