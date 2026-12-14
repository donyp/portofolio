import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TypewriterEffect = ({ text }) => {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= text.length) {
        setDisplayText(text.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 80);

    return () => clearInterval(timer);
  }, [text]);

  return (
    <span className="inline-block">
      {displayText}
      <span className="animate-pulse" aria-hidden="true">|</span>
    </span>
  );
};

const WelcomeScreen = ({ onLoadingComplete }) => {
  const [isLoading, setIsLoading] = useState(true);
  const onCompleteRef = useRef(onLoadingComplete);

  useEffect(() => {
    onCompleteRef.current = onLoadingComplete;
  }, [onLoadingComplete]);

  useEffect(() => {
    const hasSeenWelcome = sessionStorage.getItem("welcomeSeen");
    if (hasSeenWelcome) {
      onCompleteRef.current?.();
      return;
    }

    let innerTimer;
    const timer = setTimeout(() => {
      setIsLoading(false);
      innerTimer = setTimeout(() => {
        sessionStorage.setItem("welcomeSeen", "true");
        onCompleteRef.current?.();
      }, 600);
    }, 2200);

    return () => {
      clearTimeout(timer);
      if (innerTimer) clearTimeout(innerTimer);
    };
  }, []);

  const handleSkip = () => {
    setIsLoading(false);
    sessionStorage.setItem("welcomeSeen", "true");
    onCompleteRef.current?.();
  };

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 bg-[#030014] z-[200]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: "easeInOut" } }}
        >
          {/* Skip Button */}
          <button
            type="button"
            className="absolute top-6 right-6 min-w-[44px] min-h-[44px] px-4 py-2 rounded-lg border border-white/15 text-slate-200 hover:text-white hover:border-indigo-400/60 transition-colors flex items-center gap-2 z-50"
            onClick={handleSkip}
          >
            <span className="text-sm font-medium">Skip</span>
          </button>

          <div className="relative min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-3xl mx-auto text-center space-y-6">
              <div className="inline-flex px-6 py-4 bg-[#0b0a1c] rounded-xl border border-white/15">
                <span className="text-3xl sm:text-4xl font-bold text-indigo-400 tracking-wide">
                  DS
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-white">
                Doni Sugiharto
              </h1>

              <p className="text-lg sm:text-xl text-slate-300">
                <TypewriterEffect text="Brand & Visual Design Portfolio" />
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeScreen;
