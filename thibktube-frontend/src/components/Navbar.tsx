import { useState, useEffect, useRef } from "react";
import { Menu, Search, Mic, Bell, User, Filter, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReactDOM from "react-dom";

type FiltersType = {
  category: string[];
  contentType: string[];
  language: string[];
  uploadTime: string;
};

export default function Navbar({
  toggleSidebar = () => {},
  openLogin = () => {},
  isLoggedIn = false,
  setIsLoggedIn = () => {},
}: any) {
  const [openDropdown, setOpenDropdown] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [search, setSearch] = useState("");

  //  TYPE SAFE STATE
  const [filters, setFilters] = useState<FiltersType>({
    category: [],
    contentType: [],
    language: [],
    uploadTime: "",
  });

  //mic
  const [isListening, setIsListening] = useState(false);
  const [showMicPopup, setShowMicPopup] = useState(false);
  const recognitionRef = useRef<any>(null);

  //mic
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.log("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      setShowMicPopup(false); // popup auto close
    };

    recognition.onresult = (event: any) => {
      const voiceText = event.results[0][0].transcript;

      setSearch(voiceText);

      setTimeout(() => {
        window.location.href = `/?keyword=${encodeURIComponent(voiceText)}`;
      }, 500);
    };

    recognition.onerror = (event: any) => {
      console.log("Mic error:", event.error);
      setIsListening(false);
      setShowMicPopup(false);
    };

    recognitionRef.current = recognition;
  }, []);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    setFilters({
      category: params.get("category")?.split(",") || [],
      contentType: params.get("type")?.split(",") || [],

      language:
        params
          .get("language")
          ?.split(",")
          .map((l) => l.charAt(0).toUpperCase() + l.slice(1)) || [],

      uploadTime: params.get("uploadTime") || "",
    });

    setSearch(params.get("keyword") || "");
  }, []);

  const navigate = useNavigate();

  //  USER IMAGE
  const getUserImage = () => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) return null;

    //  FIRST: profileImage check
    if (user.profileImage) {
      return user.profileImage.startsWith("http")
        ? user.profileImage
        : `http://localhost:8081/uploads/${user.profileImage}`;
    }

    //  SECOND: Google fallback
    if (user.picture) {
      return user.picture;
    }

    return null;
  };

  const [userImage, setUserImage] = useState(getUserImage());

  useEffect(() => {
    const updateUser = () => setUserImage(getUserImage());
    window.addEventListener("userChanged", updateUser);
    return () => window.removeEventListener("userChanged", updateUser);
  }, []);

  //  FILTER ACTIVE CHECK
  const isFilterActive =
    filters.category.length ||
    filters.contentType.length ||
    filters.language.length ||
    filters.uploadTime;

  //  CHECKBOX
  const handleCheckbox = (type: keyof FiltersType, value: string) => {
    setFilters((prev) => {
      const list = prev[type] as string[];

      const exists = list.includes(value);

      return {
        ...prev,
        [type]: exists ? list.filter((v) => v !== value) : [...list, value],
      };
    });
  };

  //  SEARCH (FINAL FIX)
  const handleSearch = () => {
    const query = new URLSearchParams();

    query.append("keyword", search.trim() || "");

    if (filters.category.length)
      query.append("category", filters.category.join(","));

    if (filters.contentType.length)
      query.append("type", filters.contentType.join(","));

    if (filters.language.length)
      query.append(
        "language",
        filters.language.map((l) => l.toLowerCase()).join(","),
      );

    if (filters.uploadTime) query.append("uploadTime", filters.uploadTime);

    window.location.href = `/?${query.toString()}`;

    setShowFilter(false);
  };

  //mic

  const handleMicClick = () => {
    const recognition = recognitionRef.current;

    if (!recognition) {
      alert("Mic not supported");
      return;
    }

    setShowMicPopup(true);
    recognition.start();
  };

  //  USER CLICK
  const handleUserClick = () => {
    if (!isLoggedIn) openLogin();
    else setOpenDropdown(!openDropdown);
  };

  //  LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("userChanged"));
    setIsLoggedIn(false);
    setOpenDropdown(false);
    navigate("/");
  };

  return (
    <div className="flex items-center justify-between px-6 py-1 bg-black/80 backdrop-blur-md border-b border-gray-800 text-white sticky top-0 z-50">
      {/* LEFT */}
      <div className="flex items-center gap-4">
        <Menu onClick={toggleSidebar} className="cursor-pointer" />

        <h1
          onClick={() => {
            try {
              navigate("/");
              setTimeout(() => {
                window.location.replace("/");
              }, 100);
            } catch {
              window.location.replace("/");
            }
          }}
          className="flex items-center gap-0 cursor-pointer"
        >
          {/* FIXED SIZE BOX */}
          <div className="w-10 h-10 flex items-center justify-center overflow-visible">
            {/* BIGGER SVG */}
            <svg viewBox="0 0 120 120" className="w-12 h-12">
              <polygon points="30,20 60,40 30,60" fill="#ff0000" />
              <polygon points="60,40 100,60 60,80" fill="#ff0000" />
              <polygon points="30,60 60,80 45,100 15,75" fill="#ff0000" />
            </svg>
          </div>

          <span className="font-bold text-lg">WatchNest</span>
        </h1>
      </div>

      {/* CENTER */}
      <div className="flex items-center w-[45%] relative">
        <div className="flex w-full bg-[#121212] border border-gray-700 rounded-full overflow-hidden focus-within:border-blue-500 transition">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
            placeholder="Search here what you want..."
            className="flex-1 px-4 h-8 bg-transparent outline-none text-sm"
          />

          <button onClick={handleSearch} className="px-4 hover:bg-gray-800">
            <Search size={18} />
          </button>

          <button
            onClick={() => setShowFilter(!showFilter)}
            className={`px-4 border-l border-gray-700 hover:bg-gray-800 ${
              showFilter || isFilterActive ? "text-red-500" : ""
            }`}
          >
            <Filter size={18} />
          </button>
        </div>

        {/* FILTER PANEL */}
        {showFilter && (
          <div className="absolute top-12 right-0 w-[650px] max-h-[90vh] overflow-y-auto scrollbar-hide bg-[#0f172a]/95 backdrop-blur-xl border border-gray-700 rounded-2xl p-4 shadow-2xl z-50">
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-lg text-red-600">Filters</h2>
              <X
                onClick={() => setShowFilter(false)}
                className="cursor-pointer text-red-500"
              />
            </div>

            {/* Upload Time */}
            <FilterSection
              title="Upload Time"
              items={["Recent", "30 min", "1 hour", "2 hour"]}
              selected={[filters.uploadTime]}
              onChange={(val: any) =>
                setFilters((prev: any) => ({
                  ...prev,
                  uploadTime: prev.uploadTime === val ? "" : val,
                }))
              }
            />

            {/* Category */}
            <FilterSection
              title="Category"
              items={[
                "Education",
                "Programming",
                "News",
                "Islamic",
                "Non Islamic",
                "Entertainment",
                "Cooking",
                "Fitness",
                "Gaming",
                "Music",
                "Vlogs",
              ]}
              selected={filters.category}
              onChange={(val: any) => handleCheckbox("category", val)}
            />

            {/* Content Type */}
            <FilterSection
              title="Content Type"
              items={["VIDEO", "AUDIO"]}
              selected={filters.contentType}
              onChange={(val: any) => handleCheckbox("contentType", val)}
            />

            {/* Language */}
            <FilterSection
              title="Language"
              items={["Hindi", "English"]}
              selected={filters.language}
              onChange={(val: any) => handleCheckbox("language", val)}
            />

            {/* ACTIONS */}
            <div className="flex justify-between mt-5">
              <button
                onClick={() => {
                  setFilters({
                    category: [],
                    contentType: [],
                    language: [],
                    uploadTime: "",
                  });

                  setSearch(""); // reset search
                  navigate("/"); // reload home
                  setShowFilter(false); // close panel
                }}
                className="text-sm px-3 py-1.5 rounded-lg text-gray-300 bg-[#1f2937] hover:bg-red-600 hover:text-white transition"
              >
                Clear All
              </button>

              <button
                onClick={handleSearch}
                className="bg-blue-600 hover:bg-red-600 px-4 py-1.5 rounded-lg text-sm"
              >
                Apply
              </button>
            </div>
          </div>
        )}

        <div className="ml-3">
          <div
            onClick={handleMicClick}
            className="p-2 rounded-full cursor-pointer bg-[#1f1f1f] hover:bg-gray-700 transition"
          >
            <Mic size={16} />
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-4 relative">
        <Bell className="cursor-pointer" />

        <div
          onClick={handleUserClick}
          className="bg-gray-700 p-1 rounded-full cursor-pointer hover:bg-gray-600 overflow-hidden"
        >
          {userImage ? (
            <img
              src={userImage}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <User size={18} />
          )}
        </div>

        {isLoggedIn && openDropdown && (
          <div className="absolute right-0 top-12 w-40 bg-[#1f1f1f] border border-gray-700 rounded-xl shadow-lg z-50">
            <button
              onClick={() => {
                navigate("/user-dashboard");
                setOpenDropdown(false);
              }}
              className="w-full text-left px-4 py-2 hover:bg-gray-800"
            >
              User Dashboard
            </button>

            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 hover:bg-gray-800 text-red-400"
            >
              Logout
            </button>
          </div>
        )}
      </div>

      {showMicPopup &&
        ReactDOM.createPortal(
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[9999]">
            <div className="bg-[#1f1f1f] p-10 rounded-2xl flex flex-col items-center gap-6 shadow-2xl w-[320px]">
              {" "}
              {/* MIC ICON */}
              <div
                className={`p-6 rounded-full ${
                  isListening ? "bg-red-600 animate-pulse" : "bg-gray-700"
                }`}
              >
                <Mic size={40} />
              </div>
              {/* TEXT */}
              <p className="text-white text-lg font-semibold text-center">
                {isListening ? "Listening..." : "Tap to speak"}
              </p>
              {/* CANCEL */}
              <button
                onClick={() => setShowMicPopup(false)}
                className="text-sm text-gray-400 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

/* FILTER SECTION */
function FilterSection({ title, items, selected, onChange }: any) {
  return (
    <div className="mb-2">
      <h3 className="text-sm font-semibold mb-2">{title}</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {items.map((item: any) => {
          const active = selected.includes(item);
          return (
            <div
              key={item}
              onClick={() => onChange(item)}
              className={`cursor-pointer px-3 py-2 rounded-lg text-sm border transition
              ${
                active
                  ? "bg-red-600 border-blue-500"
                  : "bg-[#1f2937] border-gray-700 hover:bg-gray-700"
              }`}
            >
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );
}
