import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

const BASE_URL = "http://localhost:8081";

export default function UserAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return;

    fetch(`${BASE_URL}/api/dashboard/${user.id}`)
      .then((res) => res.json())
      .then((res) => {
        console.log("API DATA 👉", res);
        setData(res);
      })
      .catch((err) => console.error(err));
  }, []);

  if (!data) return <p className="text-white p-4">Loading...</p>;

  // 📊 Format
  const formatTrend = (trend) => {
    if (!trend || Object.keys(trend).length === 0) {
      return [{ date: "No Data", time: 0 }];
    }

    return Object.keys(trend).map((date) => ({
      date,
      time: trend[date],
    }));
  };

  const formatQuiz = (quiz) => {
    if (!quiz || Object.keys(quiz).length === 0) {
      return [{ topic: "No Data", score: 0 }];
    }

    return Object.keys(quiz).map((topic) => ({
      topic,
      score: quiz[topic],
    }));
  };

  return (
    <div className="bg-black min-h-screen text-white p-6">
      {/* 🔝 TOP */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card title="Watch Time" value={data.totalWatchTime} />
        <Card title="Avg Score" value={data.avgScore.toFixed(1)} />
        <Card title="Streak 🔥" value={data.streak} />
        <Card title="Completed" value={data.completedVideos} />
      </div>

      {/* 💡 INSIGHTS */}
      <div className="bg-gray-900 p-4 rounded-xl mb-6">
        <h2 className="text-lg font-bold mb-2">Smart Insights</h2>

        <p className="text-red-400">
          🔴 Weak Topics:{" "}
          {data.weakTopics?.length > 0 ? data.weakTopics.join(", ") : "None"}
        </p>

        <p className="text-green-400">
          📈 Improvement: {data.improvement > 0 ? "+" : ""}
          {data.improvement.toFixed(1)}%
        </p>

        <p className="text-yellow-400">💡 {data.suggestion}</p>
      </div>

      {/* 📊 GRAPHS */}
      <div className="grid grid-cols-2 gap-6">
        {/* Watch Trend */}
        <div className="bg-gray-900 p-4 rounded-xl">
          <h3 className="mb-2 font-semibold">Watch Time Trend</h3>

          <LineChart
            width={400}
            height={250}
            data={formatTrend(data.watchTrend)}
          >
            <CartesianGrid stroke="#444" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="time" stroke="#00ffcc" />
          </LineChart>
        </div>

        {/* Quiz */}
        <div className="bg-gray-900 p-4 rounded-xl">
          <h3 className="mb-2 font-semibold">Quiz Performance</h3>

          <BarChart
            width={400}
            height={250}
            data={formatQuiz(data.quizPerformance)}
          >
            <CartesianGrid stroke="#444" />
            <XAxis dataKey="topic" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#ff7f50" />
          </BarChart>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="bg-gray-900 p-4 rounded-xl text-center">
      <h3 className="text-gray-400 text-sm">{title}</h3>
      <p className="text-2xl font-bold mt-2">{value}</p>
    </div>
  );
}
