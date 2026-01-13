import { db } from '@/service/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UserTripCardItem from '@/my-trips/components/UserTripCardItem';

const TravelerDashboard = () => {
    const [userTrips, setUserTrips] = useState([]);
    const [filteredTrips, setFilteredTrips] = useState([]);
    const [location, setLocation] = useState('');
    const [budget, setBudget] = useState('');
    const [days, setDays] = useState('');
    const [people, setPeople] = useState('');
    const [locationSuggestions, setLocationSuggestions] = useState([]);
    const navigate = useNavigate();
    const [uniqueLocations, setUniqueLocations] = useState([]);

    useEffect(() => {
        GetUserTrips();
    }, []);

    useEffect(() => {
        setFilteredTrips(userTrips);
    }, [userTrips]);

    useEffect(() => {
        filterTrips();
    }, [location, budget, days, people]);

    const GetUserTrips = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            navigate('/');
            return;
        }
        try {
            const querySnapshot = await getDocs(collection(db, 'AITrips'));
            const trips = [];
            querySnapshot.forEach((doc) => {
                trips.push(doc.data());
            });
            setUserTrips(trips);
            extractUniqueLocations(trips);
        } catch (error) {
            console.error("Error fetching trips:", error);
        }
    };

    const extractUniqueLocations = (trips) => {
        const locations = trips.map(trip => trip.userSelection?.location?.label || "");
        const unique = [...new Set(locations.filter(loc => loc))];
        setUniqueLocations(unique);
    };

    const filterTrips = () => {
        let filtered = [...userTrips];

        if (location.trim()) {
            filtered = filtered.filter(trip => {
                const tripLocation = trip.userSelection?.location?.label || ""; 
                return tripLocation.toLowerCase().includes(location.trim().toLowerCase());
            });
        }
        if (budget) {
            filtered = filtered.filter(trip => trip.userSelection?.budget === budget);
        }
        if (days) {
            const [minDays, maxDays] = days.split('-').map(Number);
            filtered = filtered.filter(trip => {
                const tripDays = Number(trip.userSelection?.noOfDays || 0);
                return tripDays >= minDays && tripDays <= maxDays;
            });
        }
        if (people) {
            const [minPeople, maxPeople] = people.split('-').map(Number);
            filtered = filtered.filter(trip => {
                const travelerMatch = trip.userSelection?.Traveler?.match(/(\d+)/g);
                if (travelerMatch && travelerMatch.length > 0) {
                    const travelerCount = Number(travelerMatch[0]);
                    return travelerCount >= minPeople && travelerCount <= maxPeople;
                }
                return false;
            });
        }
        setFilteredTrips(filtered);
    };

    const handleLocationChange = (e) => {
        const value = e.target.value;
        setLocation(value);
        if (value.trim()) {
            const filteredSuggestions = uniqueLocations.filter(loc =>
                loc.toLowerCase().includes(value.toLowerCase())
            );
            setLocationSuggestions(filteredSuggestions);
        } else {
            setLocationSuggestions([]);
        }
    };

    const handleLocationSelect = (selectedLocation) => {
        setLocation(selectedLocation);
        setLocationSuggestions([]);
    };

    return (
        <div className="px-4 sm:px-6 md:px-12 lg:px-24 py-8 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
            <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl text-center mb-6 sm:mb-8">All Trips</h2>
            
            {/* Filter Section */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <input
                        type="text"
                        placeholder="Location"
                        value={location}
                        onChange={handleLocationChange}
                        className="p-3 w-full border-none focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded-full shadow-md appearance-none"
                    />
                    {locationSuggestions.length > 0 && (
                        <ul className="absolute bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 w-full z-10 rounded-lg mt-1 shadow-md">
                            {locationSuggestions.map((suggestion, index) => (
                                <li
                                    key={index}
                                    onClick={() => handleLocationSelect(suggestion)}
                                    className="p-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg"
                                >
                                    {suggestion}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="p-3 flex-1 border-none focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded-full shadow-md appearance-none"
                >
                    <option value="" disabled>Select Budget</option>
                    <option value="Cheap">Cheap</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Luxury">Luxury</option>
                </select>

                <select
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    className="p-3 flex-1 border-none focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded-full shadow-md appearance-none"
                >
                    <option value="" disabled>Select Days</option>
                    <option value="1-3">1-3 Days</option>
                    <option value="3-6">3-6 Days</option>
                    <option value="6-10">6-10 Days</option>
                </select>

                <select
                    value={people}
                    onChange={(e) => setPeople(e.target.value)}
                    className="p-3 flex-1 border-none focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded-full shadow-md appearance-none"
                >
                    <option value="" disabled>Select Number of People</option>
                    <option value="1-1">1</option>
                    <option value="2-2">2</option>
                    <option value="3-5">3-5</option>
                    <option value="5-10">5-10</option>
                </select>
            </div>

            {/* Display Trips */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
                {filteredTrips.length > 0 ? (
                    filteredTrips.map((trip, index) => (
                        <div key={index} className="transition-transform transform hover:scale-105">
                            <UserTripCardItem trip={trip} />
                        </div>
                    ))
                ) : (
                    <div className="h-[300px] w-full bg-slate-200 dark:bg-slate-700 animate-pulse rounded-lg col-span-full"></div>
                )}
            </div>
        </div>
    );
};

export default TravelerDashboard;
