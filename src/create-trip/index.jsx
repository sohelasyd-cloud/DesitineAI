import { Input } from "@/components/ui/input";
import React, { useEffect, useState } from "react";
import { SelectBudgetOptions, SelectTravelesLists } from "../constants/options";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AI_PROMPT } from "../constants/options";
import { chatSession } from "@/service/AIMODAL";
import { setDoc, doc } from "firebase/firestore";
import { db } from "@/service/firebaseConfig";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useGoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import GooglePlacesAutocomplete from "react-google-places-autocomplete";

const CreateTrip = () => {
  const [formData, setFormData] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  useEffect(() => {
    console.log(formData);
  }, [formData]);

  const OnGenerateTrip = async () => {
    const user = localStorage.getItem("user");

    if (!user) {
      setOpenDialog(true);
      return;
    }

    if (
      (formData?.noOfDays > 5 && !formData?.location) ||
      !formData?.budget ||
      !formData?.Traveler
    ) {
      toast("Please fill all details");
      return;
    }
    setLoading(true);
    const FINAL_PROMPT = AI_PROMPT.replace(
      "{location}",
      formData?.location
    )
      .replace("{totalDays}", formData?.noOfDays)
      .replace("{Traveler}", formData?.Traveler)
      .replace("{budget}", formData?.budget)
      .replace("{totalDays}", formData?.noOfDays);

    const result = await chatSession.sendMessage(FINAL_PROMPT);
    console.log(result?.response?.text());
    setLoading(false);
    SaveAiTrip(result?.response?.text());
  };

  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log(error),
  });

  const SaveAiTrip = async (TripData) => {
    setLoading(true);
    const user = JSON.parse(localStorage.getItem("user"));

    const docId = Date.now().toString();
    await setDoc(doc(db, "AITrips", docId), {
      userSelection: formData,
      tripData: JSON.parse(TripData),
      userEmail: user?.email,
      id: docId,
    });

    setLoading(false);
    navigate('/view-trip/' + docId);
  };

  const GetUserProfile = (tokenInfo) => {
    axios
      .get(
        `https://www.googleapis.com/oauth2/v1/userinfo?acess_token=${tokenInfo?.access_token}`,
        {
          headers: {
            Authorization: `Bearer ${tokenInfo?.access_token}`,
            Accept: "Application/json",
          },
        }
      )
      .then((res) => {
        console.log(res);
        localStorage.setItem("user", JSON.stringify(res.data));
        setOpenDialog(false);
        OnGenerateTrip();
      });
  };

  return (
    <div className="dark:bg-gray-900 bg-gray-50 transition-all duration-300 px-5 sm:px-10 md:px-32 lg:px-56 xl:px-10">
      {/* Removed the patch by ensuring the container has a consistent background */}
      <h2 className="font-semibold text-4xl text-gray-800 dark:text-gray-100 pt-10">
        Plan Your Trip
      </h2>
      <p className="mt-3 text-gray-600 dark:text-gray-300 text-lg">
        Enter your preferences to get a customized itinerary.
      </p>

      <div className="mt-12">
        <div className="flex flex-col gap-8">
          {/* Location Input */}
          <div>
            <h2 className="text-lg text-gray-700 dark:text-gray-300">Destination</h2>
            <GooglePlacesAutocomplete
              apiKey="AIzaSyBQt_uwdJJimsn9ZPulwvMjog81LTwIN0s"
              selectProps={{
                formData,
                onChange: (e) => handleInputChange("location", e.label),
                placeholder: "Enter location",
                className:
                  "dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 border-gray-300 focus:ring-2 focus:ring-blue-500 rounded-lg p-3 text-lg w-full mt-2",
              }}
              
            />

          </div>
          {/* Trip Duration Input */}
          <div>
            <h2 className="text-lg text-gray-700 dark:text-gray-300">Trip Duration (Days)</h2>
            <Input
              placeholder="e.g. 3"
              type="number"
              onChange={(e) => handleInputChange("noOfDays", e.target.value)}
              className="dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 border-gray-300 focus:ring-2 focus:ring-blue-500 rounded-lg p-3 text-lg w-full mt-2"
            />
          </div>
        </div>

        {/* Budget Options */}
        <div className="mt-8">
          <h2 className="text-lg font-medium text-gray-700 dark:text-gray-300">Budget</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
            {SelectBudgetOptions.map((item, index) => (
              <div
                key={index}
                className={`p-6 border cursor-pointer rounded-lg hover:shadow-lg transition-all duration-300 ease-in-out ${formData?.budget === item.title
                    ? "border-blue-500 border-2 shadow-lg"
                    : "border-gray-300 dark:border-gray-600"
                  } dark:bg-gray-800 dark:text-gray-300`}
                onClick={() => handleInputChange("budget", item.title)}
              >
                <h2 className="text-3xl text-gray-700 dark:text-gray-300">{item.icon}</h2>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-2">
                  {item.title}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Travelers Options */}
        <div className="mt-8">
          <h2 className="text-lg font-medium text-gray-700 dark:text-gray-300">Travelers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
            {SelectTravelesLists.map((item, index) => (
              <div
                key={index}
                className={`p-6 border cursor-pointer rounded-lg hover:shadow-xl transition-all duration-300 ease-in-out ${formData?.Traveler === item.people
                    ? "border-blue-500 border-2 shadow-lg"
                    : "border-gray-300 dark:border-gray-600"
                  } dark:bg-gray-800 dark:text-gray-300`}
                onClick={() => handleInputChange("Traveler", item.people)}
              >
                <h2 className="text-3xl text-gray-700 dark:text-gray-300">{item.icon}</h2>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-2">
                  {item.title}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Generate Trip Button */}
      <div className="py-10 pr-20  flex justify-end">
        <Button
          onClick={OnGenerateTrip}
          className="bg-blue-600 text-white rounded-lg px-8 py-3 hover:bg-blue-700 transition-all duration-300 ease-in-out"
          disabled={loading}
        >
          {loading ? (
            <AiOutlineLoading3Quarters className="animate-spin" />
          ) : (
            "Generate Trip"
          )}
        </Button>
      </div>

      {/* Google Sign In Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold text-gray-900 dark:text-white">
              Sign in to Google
            </DialogTitle>
            <DialogDescription className="mt-2 text-gray-500 dark:text-gray-300">
              Please sign in to Google to continue generating your trip.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center mt-6">
            <Button
              onClick={() => login()}
              className="bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white px-6 py-2 rounded-lg flex items-center"
            >
              <FcGoogle className="mr-2 text-xl" /> Sign in with Google
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreateTrip;
