import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { FcGoogle } from "react-icons/fc";
import { googleLogout } from "@react-oauth/google";
import { useGoogleLogin } from "@react-oauth/google";
import { BsMoonFill, BsSunFill } from "react-icons/bs"; // Icons for theme toggle
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [userType, setUserType] = useState(null); // State for user type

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
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log(error),
  });

  const GetUserProfile = (tokenInfo) => {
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
        const redirectPath = userType === "agency" ? "/agency-dashboard" : "/traveler-dashboard";
        console.log("Redirecting to:", redirectPath);
        window.location.href = redirectPath; // Redirect user
      });
  };

  // Theme toggle function
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  return (
    <div
      className={`p-4 shadow-lg flex justify-between items-center px-6 sticky top-0 z-50 ${
        theme === "dark" ? "bg-gray-800 text-gray-900" : "bg-gray-900 text-gray-100"
      }`}
    >
      {/* Logo Section */}
      <div className="flex items-center space-x-2">
        <a href="/">
          <span className="text-xl font-bold text-white">DestinAI</span>
        </a>
      </div>

      {/* Theme Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-black dark:text-white transition-all"
        >
          {theme === "light" ? <BsMoonFill size={20} /> : <BsSunFill size={20} />}
        </button>

        {/* Buttons / User Section */}
        {user ? (
          <div className="flex items-center gap-4">
            {user.userType === "agency" && ( // Ensure we check userType from user object
              <>
                <a href="/create-trip">
                  <Button className="rounded-lg bg-blue-500 text-white px-4 py-2 hover:bg-blue-600 transition-all">
                    + Create Trip
                  </Button>
                </a>
                <a href="/my-trips">
                  <Button className="rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-white text-gray-700 px-4 py-2 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                    My Trips
                  </Button>
                </a>
              </>
            )}
            <Popover>
              <PopoverTrigger>
                <img
                  className="h-10 w-10 rounded-full border-2 border-gray-300 dark:border-gray-600 shadow-md hover:shadow-lg transition-all"
                  src={user.picture}
                  alt="User"
                />
              </PopoverTrigger>
              <PopoverContent className="bg-white dark:bg-gray-800 backdrop-blur-md border border-white/20 dark:border-gray-700 rounded-md shadow-lg w-48 mt-2">
                <h2
                  onClick={() => {
                    googleLogout();
                    localStorage.clear();
                    window.location.reload();
                    
                  }}
                  className="p-3 text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
                >
                  Logout
                </h2>
              </PopoverContent>
            </Popover>
          </div>
        ) : (
          <Button
            onClick={() => setOpenDialog(true)}
            variant="outline"
            className="bg-black text-white rounded-full px-5 py-2 shadow-md hover:bg-gray-800 transition-all hover:text-white"
          >
            Sign In
          </Button>
        )}
      </div>

      {/* Dialog for Google Sign-In */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog} >
        <DialogContent className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full">
            <DialogHeader>
              <DialogDescription className="text-center">
                <img src="/logo.svg" alt="Logo" className="h-12 mx-auto" />
                <h2 className="font-bold text-xl mt-5 text-gray-800 dark:text-gray-100">
                  Sign In with Google
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Sign in securely using Google Authentication
                </p>

                {/* User Type Selection */}
                <div className="mt-4">
                  <select
                    onChange={(e) => setUserType(e.target.value)} // Set userType based on selection
                    className="w-full border rounded-md p-2"
                    required
                  >
                    <option value="" disabled selected>Select your role</option>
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
              </DialogDescription>
            </DialogHeader>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Header;
