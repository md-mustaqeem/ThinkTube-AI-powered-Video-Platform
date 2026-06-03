import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8081";

export default function Learning() {
  const [videos, setVideos] = useState([]);
  const [durations, setDurations] = useState({});
  const navigate = useNavigate();

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch (e) {}

  // ✅ Duration format
  const formatDuration = (sec) => {
    if (!sec) return "0:00";
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // ✅ Dynamic duration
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

  useEffect(() => {
    if (!user) return;

    fetch(`${BASE_URL}/api/history/continue/${user.id}`)
      .then((res) => res.json())
      .then(async (data) => {
        console.log("Continue Learning:", data);

        // 🔥 STEP 1: Remove duplicates (latest watchTime)
        const uniqueMap = {};

        data.forEach((item) => {
          if (
            !uniqueMap[item.videoId] ||
            item.watchTime > uniqueMap[item.videoId].watchTime
          ) {
            uniqueMap[item.videoId] = item;
          }
        });

        // 🔥 STEP 2: Convert to array
        let uniqueVideos = Object.values(uniqueMap);

        // 🔥 STEP 3: Sort (latest first)
        uniqueVideos.sort((a, b) => b.watchTime - a.watchTime);

        // 🔥 STEP 4: Fetch video details
        const fullData = await Promise.all(
          uniqueVideos.map(async (item) => {
            const res = await fetch(`${BASE_URL}/api/videos/${item.videoId}`);
            const video = await res.json();
            return { ...item, video };
          }),
        );

        setVideos(fullData);
      })
      .catch(console.error);
  }, []);

  if (!user) {
    return (
      <div className="p-4 text-white">
        <h2>Please login to see learning</h2>
      </div>
    );
  }

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">Continue Learning</h1>

      {videos.length === 0 ? (
        <p className="text-gray-400">No videos to continue</p>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {videos.map((v) => {
            const progress =
              v.duration > 0 ? (v.watchTime / v.duration) * 100 : 0;

            return (
              <div
                key={v.videoId} // ✅ FIXED KEY
                className="bg-[#1f1f1f] rounded-xl overflow-hidden cursor-pointer hover:bg-[#2a2a2a] transition"
                onClick={() =>
                  navigate(`/watch/${v.videoId}`, {
                    state: { startTime: v.watchTime },
                  })
                }
              >
                {/* Thumbnail */}
                <div className="relative">
                  <img
                    src={
                      v.video.thumbnailUrl
                        ? `${BASE_URL}/${v.video.thumbnailUrl}`
                        : "https://via.placeholder.com/300"
                    }
                    className="w-full h-40 object-cover"
                  />

                  {/* Hidden video */}
                  {v.video.videoUrl && (
                    <video
                      src={`${BASE_URL}/${v.video.videoUrl}`}
                      preload="metadata"
                      onLoadedMetadata={(e) =>
                        handleLoadedMetadata(e, v.videoId)
                      }
                      style={{ display: "none" }}
                    />
                  )}

                  {/* Duration */}
                  <span className="absolute bottom-2 right-2 bg-black/80 text-xs px-2 py-0.5 rounded">
                    {durations[v.videoId] || formatDuration(v.video.duration)}
                  </span>
                </div>

                <div className="p-3">
                  {/* Title */}
                  <p className="text-sm font-semibold line-clamp-2">
                    {v.video.title}
                  </p>

                  {/* Channel */}
                  <p className="text-xs text-gray-400 mt-1">
                    {v.video.channel?.channelName || "Unknown"}
                  </p>

                  {/* Progress bar */}
                  <div className="mt-3 h-1 bg-gray-700 rounded">
                    <div
                      className="h-1 bg-red-500 rounded"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-400 mt-1">
                    {Math.floor(progress)}% watched
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
