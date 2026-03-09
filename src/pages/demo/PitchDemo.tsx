import { useState } from "react";
import { PitchCoinAnimation } from "@/components/PitchCoinAnimation";
import { SEOHead } from "@/components/SEOHead";

const PitchDemo = () => {
  const [showAnimation, setShowAnimation] = useState(false);

  const handleTrigger = () => {
    setShowAnimation(true);
  };

  const handleAnimationComplete = () => {
    setShowAnimation(false);
  };

  return (
    <>
      <SEOHead 
        title="SkoleCoin Pitch"
        description="SkoleCoin belønningsanimasjon. Se hvordan elever mottar coins i skolens digitale belønningssystem."
        noIndex
      />
    <div className="min-h-screen bg-black flex items-center justify-center relative">
      {/* Almost invisible trigger button in bottom-right corner */}
      <button
        onClick={handleTrigger}
        className="absolute bottom-4 right-4 w-8 h-8 opacity-[0.02] hover:opacity-10 transition-opacity rounded"
        aria-label="Trigger animation"
      />

      {/* Premium pitch coin animation */}
      <PitchCoinAnimation
        isVisible={showAnimation}
        onComplete={handleAnimationComplete}
      />
    </div>
    </>
  );
};

export default PitchDemo;
