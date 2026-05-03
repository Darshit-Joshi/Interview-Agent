import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { motion } from "motion/react";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
} from "recharts";

function Step3({ report }) {
  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading Report...</p>
      </div>
    );
  }

  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report;

  const navigate = useNavigate();

  const questionScoreData = questionWiseScore.map((score, index) => ({
    name: `Q${index + 1}`,
    score: score.score || 0,
  }));

  const skills = [
    {
      label: "Confidence",
      value: confidence,
    },
    {
      label: "Communication",
      value: communication,
    },
    {
      label: "Correctness",
      value: correctness,
    },
  ];
  let performanceText = "";
  let shortTagline = "";

  if (finalScore >= 8) {
    performanceText = "Ready for job opportunities.";
    shortTagline = "Excellent clarity and structured responses";
  } else if (finalScore >= 5) {
    performanceText = "Needs more improvement before interview.";
    shortTagline = "Good foundation, refine articulation";
  } else {
    performanceText = "Significant improvement required";
    shortTagline = "Work on clarity and confidence";
  }

  const score = finalScore;
  const percentage = (score / 10) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 px-6 py-8">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/history")}
            className="p-3 rounded-full bg-white shadow hover:shadow-md transition"
          >
            <FaArrowLeft className="text-gray-600" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Interview Analytics Dashboard
            </h1>
            <p className="text-sm text-gray-500">
              AI Powered performance insights
            </p>
          </div>
        </div>

        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg shadow">
          Download PDF
        </button>
      </div>
      {/* SCORE CARD */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 text-center"
          >
            <h3 className="text-gray-500 mb-4 sm:mb-6 text-sm sm:text-base">
              Overall Performance
            </h3>
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 mx-auto">
              <CircularProgressbar
                value={percentage}
                text={`${score}`}
                styles={buildStyles({
                  textSize: "28px",
                  pathColor: "#10b981",
                  textColor: "ef4444",
                  trailColor: "#e5e7eb",
                })}
              />
            </div>
            <p className="text-gray-400 mt-3 text-xs sm:text-sm"> Out of 10</p>
            <div className="mt-4">
              <p className="font-semibold text-gray-800 text-sm sm:text-base">
                {performanceText}
              </p>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                {shortTagline}
              </p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              {" "}
              Skills Evaluation
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {[
                { label: "Confidence", value: confidence },
                { label: "Communication", value: communication },
                { label: "Correctness", value: correctness },
              ].map((skill, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl shadow p-4 text-center"
                >
                  <p className="text-gray-500 text-sm">{skill.label}</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    {skill.value}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* SKILLS */}

      {/* QUESTION SCORES */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          Question-wise Performance
        </h3>

        <div className="space-y-3">
          {questionWiseScore.map((q, index) => (
            <div
              key={index}
              className="flex justify-between items-center bg-gray-50 p-3 rounded-lg"
            >
              <span className="text-sm text-gray-700">
                Q{index + 1}: {q.question}
              </span>
              <span className="font-semibold text-emerald-600">
                {q.score}/10
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-2 space-y-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
        >
          <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-4 sm:mb-6">
            {" "}
            Performance Trend
          </h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={questionScoreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#22c55e"
                  fill="rgba(34, 197, 94, 0.2)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Step3;
