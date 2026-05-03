import { useState } from "react";
import { FaArrowLeft, FaCheckCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import axios from "axios";
import { ServerURL } from "../App";

function Pricing() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState("free");
  const [loadingPlan, setLoadingPlan] = useState(null);

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "₹0",
      credits: 100,
      description: "Perfect for beginners starting interview preparation.",
      features: [
        "100 AI Interview Credits",
        "Basic Performance Report",
        "Voice Interview Access",
        "Limited History Tracking",
      ],
      default: true,
    },
    {
      id: "starter",
      name: "Starter",
      price: "₹199",
      credits: 300,
      description: "For consistent learners improving interview skills.",
      features: [
        "300 AI Interview Credits",
        "Detailed Performance Reports",
        "Voice + Text Interviews",
        "Full History Access",
        "Basic Analytics",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      price: "₹499",
      credits: 800,
      description: "Advanced preparation with deeper insights.",
      features: [
        "800 AI Interview Credits",
        "Advanced Performance Analytics",
        "Personalized Feedback",
        "Unlimited History Tracking",
        "Priority Processing",
      ],
    },
    {
      id: "premium",
      name: "Premium",
      price: "₹999",
      credits: 2000,
      description: "Serious candidates preparing for top companies.",
      features: [
        "2000 AI Interview Credits",
        "AI Resume Analysis",
        "Mock HR + Technical Interviews",
        "Deep Feedback + Suggestions",
        "Faster AI Response",
      ],
    },
    {
      id: "ultimate",
      name: "Ultimate",
      price: "₹1999",
      credits: 5000,
      description: "Complete AI-powered interview mastery suite.",
      features: [
        "5000 AI Interview Credits",
        "Real-time AI Coaching",
        "Company-specific Interview Prep",
        "Full Analytics Dashboard",
        "Priority Support",
      ],
    },
  ];

  const handlePayment = async (plan) => {
    try {
      if (plan.id === "free") return;

      setLoadingPlan(plan.id);

      const amount =
        plan.id === "starter"
          ? 199
          : plan.id === "pro"
            ? 499
            : plan.id === "premium"
              ? 999
              : plan.id === "ultimate"
                ? 1999
                : 0;

      const result = await axios.post(
        ServerURL + "/api/payment/order",
        {
          planId: plan.id,
          amount: amount,
          credits: plan.credits,
        },
        { withCredentials: true },
      );

      if (!window.Razorpay) {
        alert("Razorpay not loaded");
        setLoadingPlan(null);
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: result.data.amount,
        currency: "INR",
        name: "InterviewIQ.AI",
        description: `${plan.name}-${plan.credits} Credits`,
        order_id: result.data.id,

        handler: async function (response) {
          console.log(response);
          setLoadingPlan(null);
        },

        theme: {
          color: "#10b981",
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", function (response) {
        console.log(response.error);
        setLoadingPlan(null);
      });

      rzp.open();
    } catch (error) {
      console.log(error);
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50 py-16 px-6">
      <div className="max-w-6xl mx-auto mb-14 flex items-start gap-4">
        <button
          onClick={() => navigate("/")}
          className="mt-2 p-3 rounded-full bg-white shadow hover:shadow-md transition"
        >
          <FaArrowLeft className="text-gray-600" />
        </button>

        <div className="text-center w-full">
          <h1 className="text-4xl font-bold text-gray-800">Choose Your Plan</h1>
          <p className="text-gray-500 mt-3 text-lg">
            Flexible pricing to match your interview preparations
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.id;

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => !plan.default && setSelectedPlan(plan.id)}
              whileHover={!plan.default && { scale: 1.05 }}
              className={`relative rounded-3xl p-8 transition-all duration-300 border ${
                isSelected
                  ? "border-emerald-600 shadow-2xl bg-white"
                  : "border-gray-200 bg-white shadow-md"
              } ${plan.default ? "cursor-default" : "cursor-pointer"}`}
            >
              {plan.default && (
                <div className="absolute top-6 right-6 bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-full">
                  Default
                </div>
              )}

              <h3 className="text-xl font-semibold text-gray-800">
                {plan.name}
              </h3>

              <div className="mt-4">
                <span className="text-3xl font-bold text-emerald-300">
                  {plan.price}
                </span>
                <p className="text-gray-500 mt-1">{plan.credits} Credits</p>
              </div>

              <p className="text-gray-500 mt-4 text-sm leading-relaxed">
                {plan.description}
              </p>

              <div className="mt-6 space-y-3 text-left">
                {plan.features.map((feature, i) => (
                  <div className="flex items-center gap-3" key={i}>
                    <FaCheckCircle className="text-emerald-500 text-sm" />
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              {!plan.default && (
                <button
                  disabled={loadingPlan === plan.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isSelected) setSelectedPlan(plan.id);
                    else handlePayment(plan);
                  }}
                  className={`w-full mt-8 py-3 rounded-xl font-semibold transition ${
                    isSelected
                      ? "bg-emerald-600 text-white hover:opacity-90"
                      : "bg-gray-100 text-gray-700 hover:bg-emerald-50"
                  }`}
                >
                  {loadingPlan === plan.id
                    ? "Processing..."
                    : isSelected
                      ? "Proceed to Pay"
                      : "Select Plan"}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default Pricing;
