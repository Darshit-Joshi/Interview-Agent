import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ServerURL } from "../App";
import Step3 from "../components/Step3";

const dummyReport = {
  finalScore: 7.2,
  confidence: 7.5,
  communication: 6.8,
  correctness: 7.3,
  questionWiseScore: [
    {
      question: "Tell me about yourself",
      score: 7,
      feedback: "Good structure but lacked impact.",
    },
    {
      question: "Explain closures in JavaScript",
      score: 6,
      feedback: "Concept understood but explanation weak.",
    },
    {
      question: "Difference between REST and GraphQL",
      score: 8,
      feedback: "Clear and concise explanation.",
    },
  ],
};

function InterviewReport() {
  const { id } = useParams();
  const [report, setReport] = useState(null);

  useEffect(() => {
    // TEMP: using dummy data
    setReport(dummyReport);

    // REAL API (keep this for later)
    /*
    const fetchReport = async () => {
      try {
        const result = await axios.get(
          ServerURL + `/api/interview/report/${id}`,
          { withCredentials: true }
        );
        setReport(result.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchReport();
    */
  }, [id]);

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading Report....</p>
      </div>
    );
  }

  return <Step3 report={report} />;
}

export default InterviewReport;
