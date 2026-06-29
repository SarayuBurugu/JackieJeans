import { HashRouter, Routes, Route } from "react-router-dom";
import { OnboardingProvider } from "./context/OnboardingContext";
import Landing from "./pages/Landing";
import ManualQuiz from "./pages/ManualQuiz";
import VoiceQuiz from "./pages/VoiceQuiz";
import Review from "./pages/Review";
import Completion from "./pages/Completion";

function App() {
  return (
    <OnboardingProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/quiz" element={<ManualQuiz />} />
          <Route path="/voice" element={<VoiceQuiz />} />
          <Route path="/review" element={<Review />} />
          <Route path="/completion" element={<Completion />} />
        </Routes>
      </HashRouter>
    </OnboardingProvider>
  );
}

export default App;
