import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import Chatbot from "./Chatbot";
import { BsMoonFill, BsSunFill } from "react-icons/bs"; // Icons for theme toggle
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { FcGoogle } from "react-icons/fc"; // Google icon for sign-in dialog

const Hero = () => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [openDialog, setOpenDialog] = useState(false); // State for dialog
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState(null); // State for user type
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")); // Check if user is logged in

  // Apply theme on component mount and theme toggle
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Google login setup
  const login = useGoogleLogin({
    onSuccess: (codeResp) => getUserProfile(codeResp),
    onError: (error) => console.log(error),
  });

  const getUserProfile = (tokenInfo) => {
    axios
      .get(
        `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`,
        {
          headers: {
            Authorization: `Bearer ${tokenInfo?.access_token}`,
            Accept: "Application/json",
          },
        }
      )
      .then((res) => {
        const userData = { ...res.data, userType }; // Include userType in userData
        localStorage.setItem("user", JSON.stringify(userData));
        setOpenDialog(false);

        // Redirect to the appropriate dashboard
        const redirectPath =
          userType === "agency" ? "/agency-dashboard" : "/traveler-dashboard";
        console.log("Redirecting to:", redirectPath);
        window.location.href = redirectPath; // Redirect user
      });
  };

  // Handle Get Started button click
  const handleGetStarted = () => {
    if (user) {
      // Redirect based on user type if already logged in
      const redirectPath =
        user.userType === "agency"
          ? "/agency-dashboard"
          : "/traveler-dashboard";
      navigate(redirectPath);
    } else {
      // Open sign-in dialog if user is not logged in
      setOpenDialog(true);
    }
  };

  // Theme toggle function
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  return (
    <div className="relative flex flex-col items-center gap-8 px-8 py-16 min-h-screen justify-center overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      >
        <source src="/background.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay to darken or lighten the background video */}
      <div className="absolute top-0 left-0 w-full h-full bg-black opacity-40 z-10"></div>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-2 bg-gray-200 dark:bg-gray-700 rounded-full z-20"
      >
        {theme === "light" ? <BsMoonFill /> : <BsSunFill />}
      </button>

      {/* Main Content */}
      <div className="relative z-20 text-center">
        <h1 className="font-extrabold text-5xl sm:text-6xl text-[#fff] dark:text-gray-100 leading-tight">
          <span className="text-[#fff]">DestinAI:</span>
          <br />
          An AI -Powered Personalized Travel Planning System  
        </h1>

        <Button
          onClick={handleGetStarted}
          className="bg-[#d85642] text-white rounded-full px-8 py-4 shadow-lg hover:bg-[#fff] hover:text-black transition-all mt-6"
        >
          Get Started
        </Button>

        <h1 className="font-bold sm:text-2xl text-white dark:text-gray-100 leading-tight mt-8">
          Try Our New DestinAI Chatbot feature and Currency Converter
        </h1>

        {/* Chatbot */}
        <div className="mt-8 w-full md:w-1/2 lg:w-full">
          <Chatbot />
        </div>
      </div>

      {/* Dialog for Google Sign-In */}
      {openDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full">
            <h2 className="font-bold text-xl text-center text-gray-800 dark:text-gray-100">
              Sign In with Google
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2">
              Sign in securely using Google Authentication
            </p>
            <div className="mt-4">
              <select
                onChange={(e) => setUserType(e.target.value)} // Set userType based on selection
                className="w-full border rounded-md p-2"
                required
              >
                <option value="" disabled selected>
                  Select your role
                </option>
                <option value="traveler">Traveler</option>
                <option value="agency">Agency</option>
              </select>
            </div>
            <Button
              disabled={loading || !userType} // Disable if userType is not selected
              onClick={login}
              className="w-full mt-6 bg-black text-white rounded-full py-3 hover:bg-gray-800 transition-all flex items-center justify-center gap-4"
            >
              <FcGoogle className="h-6 w-6" />
              Sign in With Google
            </Button>
            <button
              onClick={() => setOpenDialog(false)}
              className="mt-4 text-center text-gray-600 hover:underline"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Hero;
