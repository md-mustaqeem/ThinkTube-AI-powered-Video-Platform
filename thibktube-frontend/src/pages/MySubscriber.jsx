import React from "react";
import { Users, Bell } from "lucide-react";

function MySubscriber() {
  const subscribers = [
    {
      id: 1,
      name: "Code With Java",
      image: "https://i.pravatar.cc/150?img=1",
      subscribers: "12.5K Subscribers",
    },
    {
      id: 2,
      name: "React Master",
      image: "https://i.pravatar.cc/150?img=2",
      subscribers: "8.2K Subscribers",
    },
    {
      id: 3,
      name: "ThinkTube Official",
      image: "https://i.pravatar.cc/150?img=3",
      subscribers: "25K Subscribers",
    },
    {
      id: 4,
      name: "Spring Boot Hub",
      image: "https://i.pravatar.cc/150?img=4",
      subscribers: "15K Subscribers",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f0f] p-6">
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
          <Users className="text-white" size={28} />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-white">My Subscribers</h1>

          <p className="text-gray-400 text-sm mt-1">
            Manage your subscribers and audience
          </p>
        </div>
      </div>

      {/* SUBSCRIBER LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {subscribers.map((subscriber) => (
          <div
            key={subscriber.id}
            className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl p-5 hover:border-cyan-500 transition-all duration-300 shadow-lg"
          >
            {/* TOP */}
            <div className="flex items-center gap-4">
              <img
                src={subscriber.image}
                alt={subscriber.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-cyan-500"
              />

              <div>
                <h2 className="text-white text-lg font-semibold">
                  {subscriber.name}
                </h2>

                <p className="text-gray-400 text-sm mt-1">
                  {subscriber.subscribers}
                </p>
              </div>
            </div>

            {/* BUTTON */}
            <button className="mt-5 w-full h-11 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium flex items-center justify-center gap-2 hover:scale-[1.02] transition">
              <Bell size={18} />
              Subscribed
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MySubscriber;
