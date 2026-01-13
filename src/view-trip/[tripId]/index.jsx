import { doc, setDoc, collection, getDoc } from "firebase/firestore";
import { db } from "@/service/firebaseConfig"; // Adjust this import based on your Firebase config
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import InfoSection from '@/components/InfoSection';
import Hotels from '@/components/Hotels';
import PlacestoVisit from '@/components/PlacestoVisit';
import Footer from '@/components/Footer';
import jsPDF from 'jspdf';
import { PHOTO_REF_URL, GetPlaceDetails } from '@/service/GlobalApi';

// Enquiry form component with modal functionality
const EnquiryForm = ({ isOpen, onClose, onSubmit }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [contactNumber, setContactNumber] = useState('');
    const { tripId } = useParams();
    const [trip, setTrip] = useState({});

    const GetTripData = async () => {
        try {
            const docRef = doc(db, 'AITrips', tripId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                console.log("Document:", docSnap.data());
                setTrip(docSnap.data());
            } else {
                toast.error("No Such Trip Found");
            }
        } catch (error) {
            console.error("Error fetching document:", error);
            toast.error("Failed to fetch trip details");
        }
    };

    useEffect(() => {
        if (tripId) {
            GetTripData();
        }
    }, [tripId]);

    const createAgency = async (agencyId, agencyData) => {
        console.log("Creating agency with ID:", agencyId);
        try {
            const agencyDocRef = doc(db, 'agencies', agencyId);
            await setDoc(agencyDocRef, {
                name: agencyData.name,
                email: agencyData.email,
            }, { merge: true });

            const enquiriesCollectionRef = collection(agencyDocRef, 'enquiries');
            const enquiryDocRef = doc(enquiriesCollectionRef, agencyData.contactNumber);

            await setDoc(enquiryDocRef, {
                name: agencyData.name,
                email: agencyData.email,
                tripId: agencyData.tripId,
                inquiryDate: agencyData.enquiryDate
            });

            console.log(`Enquiry for agency with ID ${agencyId} created successfully.`);
        } catch (error) {
            console.error("Error creating enquiry:", error);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const now = new Date();
        const enquiryDate = new Intl.DateTimeFormat('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
            weekday: 'long',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(now);

        const agencyData = {
            name,
            email,
            contactNumber,
            tripId,
            enquiryDate,
        };

        createAgency(trip.userEmail, agencyData);
        onSubmit({ name, email, contactNumber, tripId, enquiryDate });
    };

    if (!isOpen) return null;

    return ( 
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-md shadow-lg max-w-sm w-full">
                {localStorage.getItem("user").userType === "agency" ? <h2 className="text-lg font-bold mb-4">Enquire Now</h2> : null}
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name"
                        className="mb-3 p-2 w-full border rounded"
                        required
                    />
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                        className="mb-3 p-2 w-full border rounded"
                        required
                    />
                    <input
                        type="tel"
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="Contact Number"
                        className="mb-3 p-2 w-full border rounded"
                        required
                    />
                    <button
                        type="submit"
                        className="bg-blue-500 text-white p-2 rounded w-full"
                    >
                        Submit
                    </button>
                </form>
                <button onClick={onClose} className="mt-3 text-gray-500">Close</button>
            </div>
        </div>
    );
};

const Viewtrip = () => {
    const { tripId } = useParams();
    const [trip, setTrip] = useState({});
    const [loadingPDF, setLoadingPDF] = useState(false);
    const [userType, setUserType] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        setUserType(storedUser?.userType); // Get userType from localStorage

        if (tripId) {
            GetTripData();
        }
    }, [tripId]);

    const GetTripData = async () => {
        try {
            const docRef = doc(db, 'AITrips', tripId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                console.log("Document:", docSnap.data());
                setTrip(docSnap.data());
            } else {
                toast.error("No Such Trip Found");
            }
        } catch (error) {
            console.error("Error fetching document:", error);
            toast.error("Failed to fetch trip details");
        }
    };

    const handleFormSubmit = async (formData) => {
        console.log("Form Submitted:", formData);
        setIsFormOpen(false);
        toast.success("Enquiry submitted successfully");
    };

    const generatePDF = async () => {
        if (!trip || Object.keys(trip).length === 0) {
            toast("No trip data available for PDF generation");
            return;
        }

        setLoadingPDF(true);

        const doc = new jsPDF();
        const margin = 14;
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        let verticalOffset = 20;
        const imageWidth = 100;
        const imageHeight = 60;

        const loadImage = async (url) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = url;
            });
        };

        const addWrappedText = (text, x, y, maxWidth, lineHeight) => {
            const splitText = doc.splitTextToSize(text, maxWidth);
            splitText.forEach((line) => {
                checkPageBreak(lineHeight);
                doc.text(line, x, verticalOffset);
                verticalOffset += lineHeight;
            });
        };

        const checkPageBreak = (spaceNeeded) => {
            if (verticalOffset + spaceNeeded > pageHeight - margin) {
                doc.addPage();
                verticalOffset = margin;
            }
        };

        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.text("Exciting Trip Details", margin, verticalOffset);
        verticalOffset += 10;

        doc.setLineWidth(0.5);
        doc.line(margin, verticalOffset, pageWidth - margin, verticalOffset);
        verticalOffset += 10;

        doc.setFont("helvetica", "italic");
        doc.setFontSize(12);
        doc.text("Get ready for an unforgettable experience!", margin, verticalOffset);
        verticalOffset += 10;

        if (trip.tripData?.hotels?.length > 0) {
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            doc.text("Accommodations", margin, verticalOffset);
            verticalOffset += 10;

            doc.setFontSize(12);
            for (const hotel of trip.tripData.hotels) {
                const { hotelName, hotelAddress, priceRange, rating, description } = hotel;

                checkPageBreak(40);
                doc.setFont("helvetica", "bold");
                doc.text(hotelName, margin, verticalOffset);
                verticalOffset += 5;

                doc.setFont("helvetica", "normal");
                addWrappedText(`Address: ${hotelAddress}`, margin, verticalOffset, pageWidth - 2 * margin, 7);
                addWrappedText(`Price Range: ${priceRange}`, margin, verticalOffset, pageWidth - 2 * margin, 7);
                addWrappedText(`Rating: ${rating} stars`, margin, verticalOffset, pageWidth - 2 * margin, 7);
                addWrappedText(`Description: ${description}`, margin, verticalOffset, pageWidth - 2 * margin, 7);
                verticalOffset += 10;

                try {
                    const hotelPhotoURL = await GetPlacePhoto(hotelName);
                    if (hotelPhotoURL) {
                        const img = await loadImage(hotelPhotoURL);
                        checkPageBreak(imageHeight + 10);
                        doc.addImage(img, 'JPEG', margin, verticalOffset, imageWidth, imageHeight);
                        verticalOffset += imageHeight + 10;
                    } else {
                        doc.text("Image not available", margin, verticalOffset);
                        verticalOffset += 10;
                    }
                } catch (err) {
                    console.error("Failed to load photo:", err);
                    doc.text("Image not available", margin, verticalOffset);
                    verticalOffset += 10;
                }
            }
        }

        if (trip.tripData?.itinerary?.length > 0) {
            doc.addPage();
            verticalOffset = margin;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(18);
            doc.text("Itinerary", margin, verticalOffset);
            verticalOffset += 10;

            doc.setFontSize(12);
            for (const dayPlan of trip.tripData.itinerary) {
                checkPageBreak(20);
                doc.setFont("helvetica", "bold");
                doc.text(dayPlan.day, margin, verticalOffset);
                verticalOffset += 5;

                doc.setFont("helvetica", "normal");
                for (const place of dayPlan.plan) {
                    checkPageBreak(15);
                    addWrappedText(`Place: ${place.placeName}`, margin, verticalOffset, pageWidth - 2 * margin, 7);
                    addWrappedText(`Details: ${place.placeDetails}`, margin, verticalOffset, pageWidth - 2 * margin, 7);
                    verticalOffset += 5;

                    try {
                        const placePhotoURL = await GetPlacePhoto(place.placeName);
                        if (placePhotoURL) {
                            const img = await loadImage(placePhotoURL);
                            checkPageBreak(imageHeight + 10);
                            doc.addImage(img, 'JPEG', margin, verticalOffset, imageWidth, imageHeight);
                            verticalOffset += imageHeight + 10;
                        } else {
                            doc.text("Image not available", margin, verticalOffset);
                            verticalOffset += 10;
                        }
                    } catch (err) {
                        console.error("Failed to load photo:", err);
                        doc.text("Image not available", margin, verticalOffset);
                        verticalOffset += 10;
                    }
                }
            }
        }

        doc.save('trip_details.pdf');
        setLoadingPDF(false);
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-10 md:px-20 lg:px-44">
            {/* Conditionally render Enquire Now Button */}
            {userType !== "agency" && (
                <button
                    onClick={() => setIsFormOpen(true)}
                    className="mb-4 p-2 bg-green-500 text-white rounded"
                >
                    Enquire Now
                </button>
            )}

            {/* Enquiry Form Popup */}
            <EnquiryForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSubmit={handleFormSubmit}
            />

            <InfoSection trip={trip} />
            <Hotels trip={trip} />
            <PlacestoVisit trip={trip} />
            <Footer trip={trip} />

            <button
                onClick={generatePDF}
                className="mt-6 bg-blue-500 text-white p-2 rounded"
                disabled={loadingPDF}
            >
                {loadingPDF ? "Generating PDF..." : "Download PDF"}
            </button>
        </div>
    );
};

export default Viewtrip;
