import React from "react";
import { Button } from "./ui/button";
import { FaMapLocationDot } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { PHOTO_REF_URL } from "@/service/GlobalApi";
import { useState, useEffect } from "react";
import { GetPlaceDetails } from "@/service/GlobalApi";

const PlaceCardItem = ({ plan }) => {
  const [photoUrl, setPhotoUrl] = useState();

  useEffect(() => {
    plan && GetPlacePhoto();
  }, [plan]);

  const GetPlacePhoto = async () => {
    const data = {
      textQuery: plan?.placeName,
    };

    const result = await GetPlaceDetails(data).then((res) => {
      const PhotoURL = PHOTO_REF_URL.replace(
        "{NAME}",
        res.data.places[0].photos[3].name
      );
      setPhotoUrl(PhotoURL);
    });
  };

  return (
    <Link
      to={"https://www.google.com/maps/search/?api=1&query=" + plan?.placeName}
    >
      <div className="border rounded-xl p-3 mt-2 flex gap-5 hover:scale-105 transition-all hover:shadow-md cursor-pointer">
        <img
          src={photoUrl}
          className="w-[150px] h-[150px] rounded-xl object-cover"
        />
        <div>
          <h2 className="font-bold text-lg">{plan.placeName}</h2>
          <p className="text-sm text-gray-400">{plan.placeDetails}</p>
          <h2>🕑 {plan.timeToTravel}</h2>
          <Button
            size="sm"
            className="bg-black text-white rounded-xl border border-black hover:text-black"
          >
            <FaMapLocationDot />
          </Button>
        </div>
      </div>
    </Link>
  );
};

export default PlaceCardItem;
