import React from "react";
import PlaceCardItem from "./PlaceCardItem";

const PlacestoVisit = ({ trip }) => {

  return (
    <div>
      <h2 className="font-bold text-lg">Places to Visit</h2>
      <div>
        {trip.tripData?.itinerary.map((item, index)=>(
            <div className="grid grid-col-2" >
                <h2 className="font-medium text-lg">{item.day}</h2>
                <div className="grid grid-col-2 gap-5">
                {item.plan.map((plan, index)=>(
                    <div className="my-3">
                        <h2 className="font-medium text-sm text-orange-500">{plan.bestTimeToVisit}</h2>
                        <PlaceCardItem plan={plan}/>
                    </div>
                ))}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default PlacestoVisit;
