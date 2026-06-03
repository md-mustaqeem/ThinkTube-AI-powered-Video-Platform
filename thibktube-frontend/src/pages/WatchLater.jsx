import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8081";

export default function WatchLater() {
  const [videos, setVideos] = useState([]);
  const navigate = useNavigate();

  const [durations, setDurations] = useState({});

  const [selectedCategory, setSelectedCategory] = useState("All");

  const user = JSON.parse(localStorage.getItem("user"));

  //  Fetch WatchLater videos (FINAL CORRECT)
  useEffect(() => {
    if (!user) return;

    fetch(`${BASE_URL}/api/watchlater/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) {
          setVideos([]);
          return;
        }

        setVideos(data);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setVideos([]);
      });
  }, [user?.id]);

  // ✅ Remove video
  const handleRemove = async (videoId) => {
    try {
      await fetch(
        `${BASE_URL}/api/watchlater/toggle?userId=${user.id}&videoId=${videoId}`,
        { method: "POST" },
      );

      // ✅ UI update
      setVideos((prev) => prev.filter((v) => v.id !== videoId));
    } catch (err) {
      console.error("Remove error:", err);
    }
  };

  const categories = [
    "All",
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
  ];

  const groupedVideos = videos.reduce((acc, video) => {
    const category = video.category || "Other";

    if (!acc[category]) acc[category] = [];
    acc[category].push(video);

    return acc;
  }, {});

  const filteredVideos =
    selectedCategory === "All"
      ? videos
      : videos.filter((v) => v.category === selectedCategory);

  const handleLoadedMetadata = (e, id) => {
    const duration = e.target.duration;

    if (!duration || isNaN(duration)) return;

    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60)
      .toString()
      .padStart(2, "0");

    setDurations((prev) => ({
      ...prev,
      [id]: `${minutes}:${seconds}`,
    }));
  };

  return (
    <div className="p-6 pl-7 pr-7 text-white bg-[#1f1f1f] min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Watch Later</h1>

      <div className="w-full overflow-hidden">
        <div className="flex gap-3 overflow-x-auto hide-scrollbar whitespace-nowrap mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap flex-shrink-0 ${
                selectedCategory === cat
                  ? "bg-white text-black"
                  : "bg-[#2c2c2c] text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {!user ? (
        <p className="text-gray-400">Please login first</p>
      ) : videos.length === 0 ? (
        <p className="text-gray-400">No saved videos</p>
      ) : (
        <div className="space-y-8">
          {Object.entries(
            selectedCategory === "All"
              ? groupedVideos
              : {
                  [selectedCategory]: groupedVideos[selectedCategory] || [],
                },
          ).map(([category, vids]) => (
            <div key={category}>
              {/* Category Title */}
              <h2 className="text-2xl font-bold mb-4 text-blue-400">
                {category}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {vids.length === 0 ? (
                  <p className="text-gray-400">No videos in this category</p>
                ) : (
                  vids.map((video) => (
                    <div key={video.id} className="cursor-pointer group">
                      {/* IMAGE */}
                      <div className="relative rounded-xl overflow-hidden">
                        <img
                          src={`${BASE_URL}/${video.thumbnailUrl}`}
                          alt="thumbnail"
                          className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                          onClick={() => navigate(`/watch/${video.id}`)}
                        />

                        {/* ❌ REMOVE BUTTON */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(video.id);
                          }}
                          className="absolute top-2 right-2 bg-black/70 hover:bg-red-600 text-white text-xs w-7 h-7 flex items-center justify-center rounded-full transition"
                        >
                          ✕
                        </button>

                        <span className="absolute bottom-2 right-2 bg-black/80 text-xs px-1.5 py-0.5 rounded">
                          {durations[video.id] || "0:00"}
                        </span>

                        {video.videoUrl && (
                          <video
                            src={`${BASE_URL}/${video.videoUrl}`}
                            preload="metadata"
                            muted
                            onLoadedMetadata={(e) =>
                              handleLoadedMetadata(e, video.id)
                            }
                            style={{ display: "none" }}
                          />
                        )}
                      </div>

                      {/* TEXT */}
                      <div className="mt-2">
                        <h2
                          className="text-sm font-semibold line-clamp-2 cursor-pointer hover:text-blue-400"
                          onClick={() => navigate(`/watch/${video.id}`)}
                        >
                          {video.title}
                        </h2>

                        <p className="text-xs text-gray-400 mt-1">
                          {video.channel?.channelName || "Unknown Channel"}
                        </p>

                        <p className="text-xs text-gray-400">
                          {video.views || 0} views
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
