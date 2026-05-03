import React, { useState } from "react";
import Step1 from "../components/Step1";
import Step3 from "../components/Step3";
import Step2 from "../components/Step2";

function InterviewPage() {
  const [step, setStep] = useState(2);
  const [interviewData, setInterviewData] = useState({
    interviewId: "demo123",
    userName: "Darshit",
    questions: [
      {
        question: "Explain how REST APIs work in a full stack application?",
        difficulty: "easy",
        timeLimit: 60,
      },
      {
        question: "How does JWT authentication work in Node.js?",
        difficulty: "easy",
        timeLimit: 60,
      },
      {
        question:
          "Explain difference between SQL and NoSQL databases with use cases?",
        difficulty: "medium",
        timeLimit: 90,
      },
      {
        question: "How would you optimize performance in a React application?",
        difficulty: "medium",
        timeLimit: 90,
      },
      {
        question:
          "Design a scalable system for handling millions of users in real-time chat.",
        difficulty: "hard",
        timeLimit: 120,
      },
    ],
  });
  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {step === 1 && (
          <Step1
            onStart={(data) => {
              setInterviewData(data);
              setStep(2);
            }}
          />
        )}
        {step === 2 && (
          <Step2
            interviewData={interviewData}
            onFinish={(report) => {
              setInterviewData(report);
              setStep(3);
            }}
          />
        )}
        {step === 3 && <Step3 report={interviewData} />}
      </div>
    </>
  );
}
export default InterviewPage;
