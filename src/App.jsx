// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ChatAssistant from './pages/ChatAssistant';

function Landing() {
  return (
    <>
      <Hero />
      <Features />
      <FAQ />
      <section id="contact" className="py-20 px-6 text-center bg-white">
        <h2 className="text-3xl font-bold">Contact</h2>
        <p className="mt-4 text-gray-600">Email us at cartly@iit.ac.lk</p>
      </section>
    </>
  );
}

/* Wrap routes in a component that can use useLocation */
function AppRoutes() {
  const { pathname } = useLocation();
  const hideFooter = pathname.startsWith('/chat'); // hide footer on /chat

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/chat" element={<ChatAssistant />} />
      </Routes>
      {!hideFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
