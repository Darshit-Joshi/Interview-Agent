import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAI } from "../services/openRouter.service.js";
import { log } from "console";
import User from "../models/user.model.js";
import Interview from "../models/interview.model.js";

export const analyzeResume = async (req, res) => {
  let filepath;

  try {
    if (!req.file) {
      return res.status(400).json({ message: "Resume required" });
    }

    filepath = req.file.path;

    // ✅ READ PDF
    const fileBuffer = await fs.promises.readFile(filepath);
    const uint8Array = new Uint8Array(fileBuffer);

    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    let resumeText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((item) => item.str).join(" ");
      resumeText += text + "\n";
    }

    resumeText = resumeText.replace(/\s+/g, " ").trim();

    console.log("TEXT:", resumeText.slice(0, 300));

    // ===============================
    // 🔥 RULE-BASED EXTRACTION
    // ===============================

    const extractProjects = (text) => {
      const lines = text
        .split(/\n|\./)
        .map((l) => l.trim())
        .filter(Boolean);

      const keywords = [
        "project",
        "developed",
        "built",
        "created",
        "implemented",
        "designed",
        "application",
      ];

      return [
        ...new Set(
          lines.filter((line) =>
            keywords.some((k) => line.toLowerCase().includes(k)),
          ),
        ),
      ].slice(0, 4);
    };

    const extractSkills = (text) => {
      const skillKeywords = [
        "javascript",
        "react",
        "node",
        "mongodb",
        "express",
        "python",
        "java",
        "c++",
        "html",
        "css",
        "sql",
        "tensorflow",
        "pytorch",
      ];

      const found = skillKeywords.filter((skill) =>
        text.toLowerCase().includes(skill),
      );

      return found.slice(0, 10);
    };

    let projects = extractProjects(resumeText);
    let skills = extractSkills(resumeText);

    // ===============================
    // 🤖 AI FALLBACK (only if needed)
    // ===============================

    if (projects.length < 2 || skills.length < 2) {
      console.log("⚠️ Using AI fallback...");

      const message = [
        {
          role: "system",
          content: `
Extract structured data from resume.

Return ONLY JSON:

{
  "role": "",
  "experience": "",
  "projects": [],
  "skills": []
}
          `,
        },
        {
          role: "user",
          content: resumeText,
        },
      ];

      const aiResponse = await askAI(message);

      let parsed = {};

      try {
        let clean = aiResponse.replace(/```json|```/g, "");
        const match = clean.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      } catch (e) {
        console.log("AI parse failed");
      }

      // merge fallback
      if (projects.length < 2) {
        projects = parsed.projects || projects;
      }

      if (skills.length < 2) {
        skills = parsed.skills || skills;
      }

      var role = parsed.role || "";
      var experience = parsed.experience || "";
    }

    // ===============================
    // 🧹 CLEANUP
    // ===============================

    fs.unlink(filepath, () => {});

    return res.json({
      role: typeof role !== "undefined" ? role : "",
      experience: typeof experience !== "undefined" ? experience : "",
      projects: projects || [],
      skills: skills || [],
      resumeText,
    });
  } catch (error) {
    console.error(error);

    if (filepath && fs.existsSync(filepath)) {
      fs.unlink(filepath, () => {});
    }

    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
};

export const generateQuestion = async (req, res) => {
  try {
    let { role, experience, mode, resumeText, projects, skills } = req.body;

    // ✅ sanitize inputs
    role = role?.trim();
    experience = experience?.trim();
    mode = mode?.trim();

    if (!role || !experience || !mode) {
      return res.status(400).json({ message: "All fields required" });
    }

    // ✅ user check
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.credits < 50) {
      return res.status(400).json({
        message: "Not enough credits. Minimum 50 required",
      });
    }

    // ✅ prepare prompt data
    const projectText =
      Array.isArray(projects) && projects.length ? projects.join(", ") : "None";

    const safeResume = resumeText?.trim() || "None";

    const skillsText =
      Array.isArray(skills) && skills.length
        ? skills.join(", ")
        : skills || "None";

    const userPrompt = `
Role: ${role}
Experience: ${experience}
Interview Mode: ${mode}
Projects: ${projectText}
Skills: ${skillsText}
Resume: ${safeResume}
`;

    if (!userPrompt.trim()) {
      return res.status(400).json({ message: "Prompt content is empty" });
    }

    // ✅ messages for AI
    const messages = [
      {
        role: "system",
        content: `
You are a professional interviewer.

Generate exactly 5 interview questions.

Rules:
- Each question must be 15–25 words
- One question per line
- No numbering
- No explanations
- Keep it realistic and practical

Difficulty:
1-2 easy
3-4 medium
5 hard
`,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ];

    // ✅ AI call
    console.log("Before AI call");
    const aiResponse = await askAI(messages);
    console.log("AI RESPONSE:", aiResponse);

    if (!aiResponse || typeof aiResponse !== "string") {
      return res.status(500).json({ message: "Invalid AI response" });
    }

    // ✅ parse questions safely
    const questionArray = aiResponse
      .split("\n")
      .map((q) => q.replace(/^\d+[\).\s-]*/, "").trim())
      .filter((q) => q.length > 10)
      .slice(0, 5);

    if (questionArray.length === 0) {
      return res.status(500).json({
        message: "AI failed to generate questions",
      });
    }

    // ✅ deduct credits AFTER success
    user.credits -= 50;
    await user.save();

    // ✅ save interview
    const interview = await Interview.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText: safeResume,
      questions: questionArray.map((q, index) => ({
        question: q,
        difficulty: ["easy", "easy", "medium", "medium", "hard"][index],
        timeLimit: [60, 60, 90, 90, 120][index],
      })),
    });

    // ✅ final response
    res.json({
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: interview.questions,
    });
  } catch (error) {
    console.error("GENERATION ERROR:", error.response?.data || error.message);

    return res.status(500).json({
      message: "Failed to generate questions",
    });
  }
};

export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer, timeTaken } = req.body;
    const interview = await Interview.findById(interviewId);
    const question = interview.questions[questionIndex];
    if (!answer) {
      question.score = 0;
      question.feedback = "You didn't submit an answer";
      question.answer = "";

      await interview.save();
      return res.json({
        feedback: question.feedback,
      });
    }

    if (timeTaken > question.timeLimit) {
      question.score = 0;
      question.feedback = "time limit exceeded";
      question.answer = answer;

      await interview.save();

      return res.json({ feedback: question.feedback });
    }

    const message = [
      {
        role: "system",
        content: `
        You are a professional human interviewer evaluating a candidate's answer in a real interview.
        Evaluate naturally and fairly like a real person would.
        Score the answer int these areas (0 to 10):

        1. Confidence - Does the answer sound clear confident and well presented?
        2. Communication - Is the laguage simple, clear and easy to understand?
        3. Correctness - Is the answer accurate, relevant and complete?

        Rules:
        -Be rrealistic and unbiased.
        -Do not give random high scores.
        - If the answer is weak, score low
        -If the answer is strong and detailed, score high.
        -Consider clarity structure and relevance

        Calculate final score = average of confidence, communication and correctness( rounded to nearest whole number).

        Feedback Rules:
        -Write natural human feedback
        -10 to 15 words only. Sounds like real interview feedack.
        -Can suggest improvement if needed
        - Do not repeat the question.
        -Do not explain scoring
        -Keep the tone professional and honest.

        Return only valid JSON in this format:
        {
        "Confidence": number,
        "Communication":number,
        "correctness":number,
        "finalScore":number,
        "feedback":"short human feedback
        }

        `,
      },
      {
        role: "user",
        content: `
        Question: ${question.question}
        Answer:${answer}
        `,
      },
    ];

    const aiResponse = await askAI(message);

    let parsed = {};

    try {
      const clean = aiResponse.replace(/```json|```/g, "");
      const match = clean.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    } catch (e) {
      console.log("AI parsing failed");
    }

    if (!parsed.finalScore) {
      parsed = {
        confidence: 0,
        communication: 0,
        correctness: 0,
        finalScore: 0,
        feedback: "Evaluation failed. Try again.",
      };
    }

    question.answer = answer;
    question.confidence = parsed.confidence;
    question.communication = parsed.communication;
    question.correctness = parsed.correctness;
    question.score = parsed.finalScore;
    question.feedback = parsed.feedback;

    await interview.save();

    return res.status(200).json({ feedback: parsed.feedback });
  } catch (error) {
    console.error(error);
  }
};

export const finishInterview = async (req, res) => {
  try {
    const { interviewId } = req.body;

    const interview = await Interview.findById(interviewId);

    if (!interview) {
      return res.status(400).json({ message: "failed to find interview" });
    }
    const totalQuestions = interview.questions.length;

    let totalScore = 0;
    let totalConfidence = 0;
    let totalCorrectness = 0;
    let totalCommunication = 0;

    interview.questions.forEach((q) => {
      totalScore += q.score || 0;
      totalCommunication += q.communication || 0;
      totalConfidence += q.confidence || 0;
      totalCorrectness += q.correctness || 0;
    });
    const finalScore = totalQuestions ? totalScore / totalQuestions : 0;
    const avgConfidence = totalQuestions ? totalConfidence / totalQuestions : 0;
    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;
    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;

    interview.finalScore = finalScore;
    interview.status = "completed";

    await interview.save();
    return res.status(200).json({
      finalScore: Number(finalScore.toFixed(1)),
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions.map((q) => ({
        question: q.question,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      })),
    });
  } catch (error) {
    return res
      .status(400)
      .json({ message: `failed to finish interview ${error}` });
  }
};

export const getMyInterviews = async (req, res) => {
  try {
    const interview = await Interview.findById({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select("role experience mode finalScore status createdAt ");
    return res.status(200).json(interview);
  } catch (err) {
    return res
      .status(500)
      .json({ message: `failed to find interview  ${err}` });
  }
};

export const getInterviewReport = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.stats(404).json({ message: "Interview not found" });
    }

    const totalQuestions = interview.questions.length;

    let totalConfidence = 0;
    let totalCorrectness = 0;
    let totalCommunication = 0;

    interview.questions.forEach((q) => {
      totalCommunication += q.communication || 0;
      totalConfidence += q.confidence || 0;
      totalCorrectness += q.correctness || 0;
    });

    const avgConfidence = totalQuestions ? totalConfidence / totalQuestions : 0;
    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;
    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;

    return res.json({
      finalScore: interview.finalScore,
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions,
    });
  } catch (err) {
    return re.status(404).json(`error occured in get interview ${err}`);
  }
};
