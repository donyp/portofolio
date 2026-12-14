import { CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

const ThankYouPage = () => {
  return (
    <main className="min-h-screen bg-[#030014] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <CheckCircle className="w-14 h-14 text-indigo-400" aria-hidden="true" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">
          Thank You
        </h1>
        <p className="text-slate-300 text-base sm:text-lg mb-8">
          Your message has been received.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center min-h-[44px] px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold transition-colors duration-200"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
};

export default ThankYouPage;
