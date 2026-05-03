import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ServerURL } from "../App";
import axios from "axios";
import { FaArrowCircleLeft } from "react-icons/fa";

function InterviewHistory() {
  // const [interviews, setInterviews] = useState([]);
  const interviews = [
    {
      _id: "1",
      role: "Frontend Developer",
      experience: "Fresher",
      mode: "AI",
      finalScore: 78,
      status: "completed",
      createdAt: "2026-04-28T10:30:00Z",
    },
    {
      _id: "2",
      role: "Backend Developer",
      experience: "1-2 years",
      mode: "AI",
      finalScore: 65,
      status: "completed",
      createdAt: "2026-04-25T14:15:00Z",
    },
    {
      _id: "3",
      role: "Full Stack Developer",
      experience: "Fresher",
      mode: "Practice",
      finalScore: null,
      status: "in-progress",
      createdAt: "2026-04-30T09:00:00Z",
    },
    {
      _id: "4",
      role: "Machine Learning Engineer",
      experience: "2+ years",
      mode: "AI",
      finalScore: 88,
      status: "completed",
      createdAt: "2026-04-20T18:45:00Z",
    },
  ];

  const navigate = useNavigate();

  useEffect(() => {
    const getMyInterviews = async (params) => {
      try {
        const result = await axios.get(
          ServerURL + "/api/interview/get-interview",
          { withCredentials: true },
        );
        setInterviews(result.data);
      } catch (error) {
        console.log(error);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to--emerald-500 py-10">
      <div className="w-[90vw] lg:w-[70vw] max-w-[90%] mx-auto">
        {/*heading */}
        <div className="mb-10 w-full flex items-start gap-4">
          <button
            onClick={() => navigate("/")}
            className="mt-1 p-3 rounded-full bg-white shadow hover:shadow-md transition"
          >
            <FaArrowCircleLeft className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {" "}
              Interview History
            </h1>
            <p className="text-sm text-gray-500">
              Track your past interviews and performance history
            </p>
          </div>
        </div>

        {/* Mappig of interview*/}
        {interviews.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl shadow text-center">
            <p className="text-gray-500">
              {" "}
              No interview Found. Start your first Interview
            </p>
          </div>
        ) : (
          <div className="grid gap-10">
            {interviews.map((item, index) => (
              <div
                key={index}
                onClick={() => navigate(`/report/${item._id}`)}
                className="bg-white p-6 rounded-2xl shadow-md hover: shadow-xl transition-all duration-300 cursor-pointer border border-gray-100"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {item.role}
                    </h3>

                    <p className="text-gray-500 text-sm mt-1">
                      {item.experience} {item.mode}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-6">
                    {/*Score*/}

                    <div className="text-right">
                      <p className="text-xl font-bold text-emerald-600">
                        {item.finalScore || 0}/10
                      </p>
                      <p className="text-xs text-gray-400">Overall Score</p>
                    </div>

                    {/*Status Badge*/}
                    <span
                      className={`px-4 py-1 rounded-full text-xs font-medium ${item.status === "completed" ? "bg-emerald-100 text-emerald-700" : "bg-yellow-100 text-yellow-700"}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default InterviewHistory;
