import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8081";

export default function QuizShow() {
  const [videos, setVideos] = useState([]);
  const [quizVideos, setQuizVideos] = useState([]);
  const navigate = useNavigate();

  const [durations, setDurations] = useState({});

  //  GET ALL VIDEOS
  useEffect(() => {
    fetch(`${BASE_URL}/api/videos`)
      .then((res) => res.json())
      .then(setVideos)
      .catch(console.error);
  }, []);

  //  FILTER QUIZ GENERATED VIDEOS
  useEffect(() => {
    if (videos.length === 0) return;

    const checkQuiz = async () => {
      try {
        const promises = videos.map((v) =>
          fetch(`${BASE_URL}/api/quiz/check/${v.id}`)
            .then((res) => res.json())
            .then((data) => (data.generated ? v : null)),
        );

        const results = await Promise.all(promises);
        const filtered = results.filter((v) => v !== null);
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setQuizVideos(filtered);
      } catch (err) {
        console.error(err);
      }
    };

    checkQuiz();
  }, [videos]);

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
    <div className="p-6 text-white min-h-screen bg-[#0f0f0f]">
      <h1 className="text-2xl font-bold mb-6"> Quiz Videos</h1>

      {quizVideos.length === 0 ? (
        <p className="text-gray-400">No Quiz Available</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {quizVideos.map((v) => (
            <div
              key={v.id}
              onClick={() => navigate(`/watch/${v.id}`)}
              className="cursor-pointer group rounded-xl p-[2px] 
                       bg-transparent 
                       hover:bg-gradient-to-r hover:from-red-400 hover:to-emerald-600
                       transition-all duration-300"
            >
              <div className="bg-[#0f0f0f] rounded-xl overflow-hidden">
                {/* Thumbnail */}
                <div className="relative">
                  <img
                    src={
                      v.thumbnailUrl
                        ? `${BASE_URL}/${v.thumbnailUrl}`
                        : "https://via.placeholder.com/150"
                    }
                    className="w-full h-54 object-cover 
                             group-hover:scale-105 transition duration-300"
                  />

                  {/* hidden video */}
                  {v.videoUrl && (
                    <video
                      src={`${BASE_URL}/${v.videoUrl}`}
                      preload="metadata"
                      onLoadedMetadata={(e) => handleLoadedMetadata(e, v.id)}
                      className="hidden"
                    />
                  )}

                  {/* duration */}
                  <span className="absolute bottom-2 right-2 bg-black/80 text-xs px-1.5 py-0.5 rounded">
                    {durations[v.id] || "0:00"}
                  </span>
                </div>

                {/* Info */}
                <div className="p-2">
                  <p className="text-sm font-semibold line-clamp-2">
                    {v.title}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {v.channel?.channelName || "Unknown Channel"}
                  </p>

                  <p className="text-xs text-gray-400">{v.views || 0} views</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
