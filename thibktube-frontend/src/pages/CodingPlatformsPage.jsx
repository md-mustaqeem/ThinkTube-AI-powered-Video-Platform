export default function CodingPlatformsPage() {
  const platforms = [
    {
      name: "LeetCode",
      description: "Practice DSA, coding interviews, contests & system design.",
      url: "https://leetcode.com",
      color: "from-yellow-400 to-orange-500",
    },
    {
      name: "HackerRank",
      description: "Coding challenges for interviews and certifications.",
      url: "https://www.hackerrank.com",
      color: "from-green-400 to-emerald-600",
    },
    {
      name: "CodeChef",
      description: "Competitive programming contests and DSA practice.",
      url: "https://www.codechef.com",
      color: "from-amber-500 to-yellow-700",
    },
    {
      name: "Codeforces",
      description: "Advanced competitive programming contests.",
      url: "https://codeforces.com",
      color: "from-blue-500 to-indigo-700",
    },
    {
      name: "GeeksforGeeks",
      description: "DSA tutorials, interview prep and coding practice.",
      url: "https://www.geeksforgeeks.org",
      color: "from-green-500 to-lime-600",
    },
    {
      name: "HackerEarth",
      description: "Programming challenges and hiring competitions.",
      url: "https://www.hackerearth.com",
      color: "from-cyan-500 to-sky-700",
    },
    {
      name: "AtCoder",
      description: "Japanese competitive programming platform.",
      url: "https://atcoder.jp",
      color: "from-slate-500 to-gray-800",
    },
    {
      name: "TopCoder",
      description: "Competitive programming and freelance challenges.",
      url: "https://www.topcoder.com",
      color: "from-red-500 to-pink-600",
    },
    {
      name: "InterviewBit",
      description: "Interview preparation roadmap and coding practice.",
      url: "https://www.interviewbit.com",
      color: "from-purple-500 to-indigo-700",
    },
    {
      name: "Exercism",
      description: "Practice coding with mentor feedback.",
      url: "https://exercism.org",
      color: "from-fuchsia-500 to-purple-700",
    },
    {
      name: "Coderbyte",
      description: "Frontend, backend and interview coding challenges.",
      url: "https://coderbyte.com",
      color: "from-rose-500 to-red-700",
    },
    {
      name: "Replit",
      description: "Online IDE and collaborative coding platform.",
      url: "https://replit.com",
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <div className="min-h-screen bg-[#1f1f1f] p-1  pt-10">
      {/* HEADER */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white">
            Coding Platforms Hub
          </h1>

          <p className="text-gray-500 mt-2 text-sm">
            Practice DSA, competitive programming & interviews.
          </p>
        </div>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {platforms.map((platform, index) => (
          <div
            key={index}
            className="bg-white rounded-3xl p-6 shadow-lg border border-gray-200 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300"
          >
            {/* TOP */}
            <div className="flex items-center justify-between mb-5">
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${platform.color} flex items-center justify-center text-white text-xl font-black shadow-lg`}
              >
                {platform.name.charAt(0)}
              </div>

              <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                Coding
              </span>
            </div>

            {/* CONTENT */}
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              {platform.name}
            </h2>

            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              {platform.description}
            </p>

            {/* BUTTON */}
            <a
              href={platform.url}
              target="_blank"
              rel="noreferrer"
              className={`h-11 rounded-2xl bg-gradient-to-r ${platform.color} flex items-center justify-center text-white font-semibold hover:scale-[1.02] transition-all duration-300`}
            >
              Open Platform
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
