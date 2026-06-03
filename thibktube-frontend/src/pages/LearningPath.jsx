import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8081";

export default function LearningPath() {
  const [videos, setVideos] = useState([]);
  const navigate = useNavigate();

  // 🔥 KEYWORDS
  const getKeywords = (text) => {
    const stopWords = [
      "the",
      "is",
      "for",
      "and",
      "with",
      "this",
      "that",
      "full",
      "course",
      "tutorial",
      "video",
      "in",
      "on",
      "of",
      "hindi",
      "project",
      "complete",
      "beginner",
      "beginners",
      "learn",
    ];

    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(" ")
      .filter((word) => word.length > 2 && !stopWords.includes(word));
  };

  // 🔥 SIMILARITY
  const calculateScore = (a, b) => {
    let score = 0;
    a.forEach((word) => {
      if (b.includes(word)) score++;
    });
    return score;
  };

  // 🔥 LEVEL SORT
  const getLevel = (title) => {
    title = (title || "").toLowerCase();
    if (title.includes("beginner") || title.includes("basic")) return 1;
    if (title.includes("intermediate")) return 2;
    if (title.includes("advanced")) return 3;
    return 2;
  };

  useEffect(() => {
    fetch(`${BASE_URL}/api/videos`)
      .then((res) => res.json())
      .then((data) => {
        if (!data || data.length === 0) {
          setVideos([]);
          return;
        }

        const lastVideoId =
          localStorage.getItem("lastWatchedVideoId") || data[0]?.id;

        const currentVideo = data.find(
          (v) => String(v.id) === String(lastVideoId),
        );

        // 🔥 STEP 1: CATEGORY MATCH (STRONG FILTER)
        let filtered = data;

        if (currentVideo?.category) {
          filtered = data.filter((v) => v.category === currentVideo.category);
        }

        // fallback
        if (filtered.length === 0) filtered = data;

        // 🔥 STEP 2: KEYWORDS
        const videosWithKeywords = filtered.map((v) => ({
          ...v,
          keywords: getKeywords((v.title || "") + " " + (v.description || "")),
        }));

        let finalVideos = videosWithKeywords;

        // 🔥 STEP 3: SIMILARITY MATCH
        if (currentVideo) {
          const currentKeywords = getKeywords(
            (currentVideo.title || "") + " " + (currentVideo.description || ""),
          );

          const similar = videosWithKeywords.filter((v) => {
            const score = calculateScore(currentKeywords, v.keywords);
            const similarity = score / (currentKeywords.length || 1);
            return similarity > 0.2;
          });

          if (similar.length > 0) finalVideos = similar;
        }

        // 🔥 STEP 4: SORT (learning path)
        finalVideos.sort((a, b) => {
          const levelDiff = getLevel(a.title) - getLevel(b.title);
          if (levelDiff !== 0) return levelDiff;
          return (b.views || 0) - (a.views || 0);
        });

        setVideos(finalVideos);
      })
      .catch((err) => console.error(err));
  }, []);

  const lastWatchedId = localStorage.getItem("lastWatchedVideoId");

  const currentIndex = videos.findIndex(
    (v) => String(v.id) === String(lastWatchedId),
  );

  let nextIndex = currentIndex + 1;
  if (currentIndex === -1) nextIndex = 0;
  if (nextIndex >= videos.length) nextIndex = videos.length - 1;

  return (
    <div className="p-6 pl-7 pr-7 text-white min-h-screen bg-[#0f0f0f]">
      <h1 className="text-2xl font-bold mb-6">📚 Smart Learning Path</h1>

      {videos.length === 0 ? (
        <p className="text-gray-400">No learning content available</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {videos.map((v, index) => {
            const isNext = index === nextIndex;

            return (
              <div
                key={v.id}
                onClick={() => navigate(`/watch/${v.id}`)}
                className="group cursor-pointer transition-all duration-300"
              >
                <div
                  className={`rounded-2xl overflow-hidden bg-[#181818] border transition-all duration-300
                  ${
                    isNext
                      ? "border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)]"
                      : "border-transparent hover:border-white/10 hover:shadow-lg"
                  }`}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={
                        v.thumbnailUrl
                          ? `${BASE_URL}/${v.thumbnailUrl}`
                          : "https://via.placeholder.com/150"
                      }
                      className="w-full h-44 object-cover group-hover:scale-110 transition duration-500"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                    {isNext && (
                      <span className="absolute top-3 left-3 bg-green-500 text-black text-xs px-3 py-1 rounded-full font-semibold">
                        🚀 Next
                      </span>
                    )}
                  </div>

                  <div className="p-3">
                    <p className="text-sm font-semibold text-white line-clamp-2 group-hover:text-blue-400 transition">
                      {v.title}
                    </p>

                    <p className="text-xs text-gray-400 mt-1">
                      {v.channel?.channelName || "Unknown Channel"}
                    </p>

                    <p className="text-xs text-gray-500">
                      {v.views || 0} views
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
