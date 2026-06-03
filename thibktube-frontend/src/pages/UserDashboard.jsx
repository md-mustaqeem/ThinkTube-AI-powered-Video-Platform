import { useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

const BASE_URL = "http://localhost:8081";

export default function UserDashboard({
  isLoggedIn,
  setIsLoggedIn,
  setIsLoginOpen,
  setIsRegisterOpen,
}) {
  const [channel, setChannel] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Fetch channel
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return;

    fetch(`${BASE_URL}/api/channels/user/${user.id}`)
      .then((res) => res.json())
      .then((data) => setChannel(data))
      .catch(() => setChannel(null));
  }, []);

  // ✅ Menu
  const menu = channel
    ? [
        { name: "Dashboard", path: "/user-dashboard" },
        { name: "MyVideos", path: "/user-dashboard/my-videos" },
        { name: "Videos Upload", path: "/user-dashboard/upload" },
        { name: "Subscribers", path: "/user-dashboard/subscribers" },
        { name: "Analytics", path: "/user-dashboard/analytics" },
        { name: "History", path: "/user-dashboard/history" },
      ]
    : [
        { name: "Dashboard", path: "/user-dashboard" },
        { name: "Create Channel", path: "/user-dashboard/create-channel" },
        { name: "MyVideos", path: "/user-dashboard/my-videos" },
        { name: "Videos Upload", path: "/user-dashboard/upload" },
        { name: "Subscribers", path: "/user-dashboard/subscribers" },
        { name: "Analytics", path: "/user-dashboard/analytics" },
        { name: "History", path: "/user-dashboard/history" },
      ];

  return (
    <div className="bg-black text-white min-h-screen">
      {/* 🔥 NAVBAR ADD */}
      <Navbar
        isLoggedIn={isLoggedIn}
        setIsLoggedIn={setIsLoggedIn}
        openLogin={() => setIsLoginOpen(true)}
        openRegister={() => setIsRegisterOpen(true)}
      />

      <div className="flex">
        {/* LEFT SIDEBAR */}
        <div className="w-64 bg-[#0f0f0f] border-r border-gray-800 p-4">
          <ul className="space-y-2">
            {menu.map((item) => (
              <li
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`cursor-pointer px-3 py-2 rounded-lg transition ${
                  location.pathname === item.path
                    ? "bg-red-600 text-white"
                    : "text-gray-400 hover:bg-red-800 hover:text-white"
                }`}
              >
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        {/* RIGHT CONTENT */}
        <div className="flex-1 p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
