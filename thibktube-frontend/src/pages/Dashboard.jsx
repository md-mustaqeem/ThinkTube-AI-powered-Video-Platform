import { useEffect, useState } from "react";
import UserAnalytics from "../components/UserAnalytics";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const BASE_URL = "http://localhost:8081";

export default function Dashboard() {
  const [data, setData] = useState([]);

  //FILTER STATE
  const [filter, setFilter] = useState("today");

  //  USER (GLOBAL SCOPE)
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user) return;

    fetch(
      `${BASE_URL}/api/history/analytics/${user.id}/filter?filter=${filter}`,
    )
      .then((res) => res.json())
      .then((res) => {
        console.log("API:", res);
        setData(Array.isArray(res) ? res : []);
      })
      .catch((err) => console.error(err));
  }, [filter]);

  //  SAFE FORMAT
  const formattedData = Array.isArray(data)
    ? data.map((item) => {
        const category = item?.category ?? item?.[0];
        const time =
          item?.totalTime ??
          item?.total_watch_time ??
          item?.watch_time ??
          item?.[1];

        return {
          category: category || "Unknown",
          time: Number(time) || 0,
        };
      })
    : [];

  const totalTime = formattedData.reduce(
    (sum, item) => sum + (Number(item.time) || 0),
    0,
  );

  // TIME FORMAT FUNCTION
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hrs > 0 ? hrs + "h " : ""}${mins}m ${secs}s`;
  };

  //  TOP CATEGORY
  const topCategory =
    formattedData.length > 0
      ? formattedData.reduce((max, item) => (item.time > max.time ? item : max))
      : null;

  return (
    <div className="p-3 pl-8 pr-8 text-white min-h-screen bg-black">
      <h1 className="text-3xl font-bold mb-4">📊 Dashboard</h1>

      {/*  FILTER DROPDOWN */}
      <div className="mb-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-gray-900 border border-gray-700 text-white px-4 py-2 rounded-lg"
        >
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>

          <option value="month">This Month</option>
          <option value="prevMonth">Previous Month</option>

          <option value="year">This Year</option>
          <option value="prevYear">Previous Year</option>

          <option value="all">All Time</option>
        </select>
      </div>

      {/*  STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="bg-gradient-to-r from-red-600 to-red-800 p-4 rounded-xl shadow">
          <h2 className="text-sm opacity-80">Total Watch Time</h2>
          <p className="text-xl font-bold">{formatTime(totalTime)}</p>
        </div>

        <div className="bg-gradient-to-r from-gray-700 to-gray-900 p-4 rounded-xl shadow">
          <h2 className="text-sm opacity-80">Top Category</h2>
          <p className="text-xl font-bold">
            {topCategory ? topCategory.category : "N/A"}
          </p>
        </div>
      </div>

      {/*  CHART */}
      <div
        className="bg-[#111] py-5 rounded-2xl shadow-lg border border-gray-800"
        style={{ paddingLeft: "25px", paddingRight: "25px" }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Watch Time by Category</h2>

          <span className="text-sm text-gray-400">
            Total: {formatTime(totalTime)}
          </span>
        </div>

        <div style={{ width: "100%", height: "320px" }}>
          {formattedData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={formattedData} margin={{ left: 20, right: 20 }}>
                <XAxis dataKey="category" stroke="#888" />
                <YAxis stroke="#888" />

                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.05)" }}
                  contentStyle={{
                    backgroundColor: "#1f1f1f",
                    borderRadius: "8px",
                    border: "none",
                  }}
                  labelStyle={{ color: "#fff" }}
                  itemStyle={{ color: "#fff" }}
                  formatter={(value) => formatTime(value)}
                />

                <Bar dataKey="time" radius={[10, 10, 0, 0]}>
                  {formattedData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        index === 0
                          ? "#ff4d4d"
                          : index === 1
                            ? "#ff1f1f"
                            : index === 2
                              ? "#c1121f"
                              : "#495057"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              No watch data available
            </div>
          )}
        </div>
      </div>

      {/* <UserAnalytics /> */}
    </div>
  );
}
