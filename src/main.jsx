import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import CreateTrip from "./create-trip/index.jsx";
import Viewtrip from "./view-trip/[tripId]/index.jsx";
import Header from "./components/custom/Header.jsx";
import MyTrips from "./my-trips/index.jsx";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Chatbot from "./components/custom/Chatbot";
import CurrencyConverterPopup from "./components/custom/CurrencyConverterPopup.jsx";
import AgencyDashboard from "./agency-dashboard/index.jsx"; // Import your Agency Dashboard
import TravelerDashboard from "./traveler-dashboard/index.jsx"; // Import your Traveler Dashboard

const MainRouter = () => {
  const [userType, setUserType] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setUserType(user.userType);
    }
  }, []);

  const router = createBrowserRouter([
    {
      path: "/",
      element: <App />,
    },
    {
      path: "/create-trip",
      element: <CreateTrip />,
    },
    {
      path: "/view-trip/:tripId",
      element: <Viewtrip />,
    },
    {
      path: "/my-trips",
      element: <MyTrips />,
    },
    {
      path: "/agency-dashboard",
      element: userType === "agency" ? <AgencyDashboard /> : <App />, // Conditional rendering based on user type
    },
    {
      path: "/traveler-dashboard",
      element: userType === "traveler" ? <TravelerDashboard /> : <App />, // Conditional rendering based on user type
    },
  ]);

  return <RouterProvider router={router} />;
};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoogleOAuthProvider clientId="147777767478-10jq7hlmc6cflb6obeb57vbi15a1u8pv.apps.googleusercontent.com">
      <Header />
      <Toaster />
      <CurrencyConverterPopup />
      <Chatbot />
      <MainRouter />
    </GoogleOAuthProvider>
  </StrictMode>
);
