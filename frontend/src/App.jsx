// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ROUTES } from "./lib/routing";

// Landing & Auth
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";

// Main
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Progress from "./pages/Progress";
import Settings from "./pages/Settings";
import Upgrade from "./pages/Upgrade";

// Game
import GameInfo from "./pages/GameInfo";
import GameMC from "./pages/GameMC";
import GameFITB1 from "./pages/GameFITB1";
import GameFITB2 from "./pages/GameFITB2";
import GameFC from "./pages/GameFC";
import GameCorrect from "./pages/GameCorrect";

// Answers
import GameAnswerMC from "./pages/GameAnswerMC";
import GameAnswerFITB from "./pages/GameAnswerFITB";
import GameAnswerFC from "./pages/GameAnswerFC";

// Collections / Reference
import AllWords from "./pages/AllWords";
import AllBalls from "./pages/AllBalls";
import Struggles from "./pages/Struggles";

// Fallback
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Landing & Auth */}
        <Route path={ROUTES.LANDING} element={<Landing />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.SIGNUP} element={<Signup />} />
        <Route path={ROUTES.ONBOARDING} element={<Onboarding />} />

        {/* Main */}
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.PROFILE} element={<Profile />} />
        <Route path={ROUTES.PROGRESS} element={<Progress />} />
        <Route path={ROUTES.SETTINGS} element={<Settings />} />
        <Route path={ROUTES.UPGRADE} element={<Upgrade />} />

        {/* Game */}
        <Route path={ROUTES.GAME_INFO} element={<GameInfo />} />
        <Route path={ROUTES.GAME_MC} element={<GameMC />} />
        <Route path={ROUTES.GAME_FITB1} element={<GameFITB1 />} />
        <Route path={ROUTES.GAME_FITB2} element={<GameFITB2 />} />
        <Route path={ROUTES.GAME_FC} element={<GameFC />} />
        <Route path={ROUTES.GAME_CORRECT} element={<GameCorrect />} />

        {/* Answers */}
        <Route path={ROUTES.ANSWER_MC} element={<GameAnswerMC />} />
        <Route path={ROUTES.ANSWER_FITB} element={<GameAnswerFITB />} />
        <Route path={ROUTES.ANSWER_FC} element={<GameAnswerFC />} />

        {/* Collections / Reference */}
        <Route path={ROUTES.WORDS} element={<AllWords />} />
        <Route path={ROUTES.BALLS} element={<AllBalls />} />
        <Route path={ROUTES.STRUGGLES} element={<Struggles />} />

        {/* 404 Fallback */}
        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
      </Routes>
    </Router>
  );
}
