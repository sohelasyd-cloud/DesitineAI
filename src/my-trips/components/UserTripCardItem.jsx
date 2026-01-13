import React, { useState, useEffect } from "react";
import { GetPlaceDetails } from "@/service/GlobalApi";
import { PHOTO_REF_URL } from "@/service/GlobalApi";
import { Link } from "react-router-dom";

const UserTripCardItem = ({ trip }) => {
  const [photoUrl, setPhotoUrl] = useState("/placeholder.jpg"); // Default placeholder image

  const GetPlacePhoto = async () => {
    if (!trip?.userSelection?.location?.label) return; // Avoid API calls if data is missing

    const data = {
      textQuery: trip.userSelection.location.label,
    };

    try {
      const result = await GetPlaceDetails(data);
      if (result?.data?.places?.length > 0 && result.data.places[0]?.photos?.length > 3) {
        const photoName = result.data.places[0].photos[3].name;
        const PhotoURL = PHOTO_REF_URL.replace("{NAME}", photoName);
        setPhotoUrl(PhotoURL);
      } else {
        console.warn("No valid photo found, using placeholder.");
      }
    } catch (error) {
      console.error("Error fetching place photo:", error);
    }
  };

  useEffect(() => {
    GetPlacePhoto();
  }, [trip]); // Only runs when `trip` changes

  return (
    <Link to={`/view-trip/${trip?.id}`}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transition-transform transform hover:scale-105 hover:shadow-2xl">
        <img
          src={photoUrl}
          className="object-cover rounded-t-xl w-full h-48"
          alt={trip?.userSelection?.location?.label || "Trip Destination"}
        />
        <div className="p-5">
          <h2 className="font-bold text-xl text-gray-800 dark:text-gray-200">
            {trip?.userSelection?.location?.label || "Unknown Destination"}
          </h2>
          <h2 className="text-md text-gray-600 dark:text-gray-300 mt-1">
            {trip?.userSelection?.noOfDays || "N/A"} Days trip with{" "}
            <span className="font-semibold">{trip?.userSelection?.budget || "Unknown Budget"}</span>{" "}
            <span className="font-semibold">{trip?.userSelection?.Traveler || "Unknown Traveler"}</span>
          </h2>
        </div>
      </div>
    </Link>
  );
};

export default UserTripCardItem;
