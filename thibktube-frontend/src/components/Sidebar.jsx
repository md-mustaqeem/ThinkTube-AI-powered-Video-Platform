import {
  Home,
  Target,
  Star,
  History,
  Clock,
  HelpCircle,
  BarChart,
  BookOpen,
  Folder,
  Code,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar({ isOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  //  Reusable class function
  const getClass = (path) => {
    const isActive =
      path === "/"
        ? location.pathname === "/"
        : location.pathname === path ||
          location.pathname.startsWith(path + "/");

    return `flex items-center gap-3 p-2 rounded cursor-pointer transition-all duration-200 ${
      isActive
        ? "bg-red-600 text-white"
        : "text-gray-300 hover:bg-red-800 hover:text-white"
    }`;
  };

  return (
    <div
      className={`fixed top-14 left-0 h-[calc(100vh-56px)] overflow-y-auto bg-black text-white w-55 p-4 transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <ul className="space-y-4">
        <li onClick={() => navigate("/")} className={getClass("/")}>
          <Home /> Home
        </li>

        <li
          onClick={() => navigate("/dashboard")}
          className={getClass("/dashboard")}
        >
          <BarChart /> Dashboard
        </li>

        {/* ✅ FIXED HERE */}
        <li
          onClick={() => navigate("/quizshow")}
          className={getClass("/quizshow")}
        >
          <HelpCircle /> Quiz
        </li>

        {/* <li
          onClick={() => navigate("/codingpage")}
          className={getClass("/codingpage")}
        >
          <Code /> Coding Platforms
        </li> */}

        <li onClick={() => navigate("/coding")} className={getClass("/coding")}>
          <Code /> Coding Here
        </li>

        <li
          onClick={() => navigate("/learning")}
          className={getClass("/learning")}
        >
          <Target /> Continue Learning
        </li>

        <li
          onClick={() => navigate("/subscriptions")}
          className={getClass("/subscriptions")}
        >
          <Star /> Subscriptions
        </li>

        <li
          onClick={() => navigate("/history")}
          className={getClass("/history")}
        >
          <History /> History
        </li>

        <li
          onClick={() => navigate("/watch-later")}
          className={getClass("/watch-later")}
        >
          <Clock /> Watch Later
        </li>

        <li
          onClick={() => navigate("/learning-path")}
          className={getClass("/learning-path")}
        >
          <BookOpen /> Learning Path
        </li>

        <li
          onClick={() => navigate("/categories")}
          className={getClass("/categories")}
        >
          <Folder /> Categories
        </li>
      </ul>
    </div>
  );
}
