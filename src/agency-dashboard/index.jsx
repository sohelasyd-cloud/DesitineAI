import React, { useEffect, useState } from 'react';
import { db } from '@/service/firebaseConfig'; // Import your Firebase configuration
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

// Register the components for Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AgencyDashboard = () => {
  const [trips, setTrips] = useState([]);
  const [expandedTrip, setExpandedTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Trips and Inquiries for Logged-in Agency
  const fetchTripsAndInquiries = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const agencyEmail = storedUser?.email;

      if (!agencyEmail) {
        console.error("Agency email not found in localStorage.");
        return;
      }

      const tripsQuery = query(
        collection(db, 'AITrips'),
        where("userEmail", "==", agencyEmail)
      );

      const tripsSnapshot = await getDocs(tripsQuery);
      const tripsData = [];

      for (const tripDoc of tripsSnapshot.docs) {
        const tripData = tripDoc.data();
        const tripId = tripDoc.id;

        const inquiriesRef = collection(db, 'agencies', agencyEmail, 'enquiries');
        const inquiriesSnapshot = await getDocs(query(inquiriesRef, where("tripId", "==", tripId)));
        
        const inquiries = inquiriesSnapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
        }));

        tripsData.push({
          tripId,
          ...tripData,
          inquiries,
        });
      }

      setTrips(tripsData);
    } catch (error) {
      console.error("Error fetching trips and inquiries:", error);
    } finally {
      setLoading(false); // Hide loading state
    }
  };

  // Expand/Collapse Trip Rows
  const toggleExpand = (tripId) => {
    setExpandedTrip(expandedTrip === tripId ? null : tripId);
  };

  useEffect(() => {
    fetchTripsAndInquiries();
  }, []);

  // Prepare data for the chart
  const inquiryCounts = trips.map(trip => trip.inquiries.length);
  const maxInquiryCount = inquiryCounts.length > 0 ? Math.max(...inquiryCounts) : 0;

  // Chart data
  const chartData = {
    labels: trips.map(trip => trip.tripName || `Trip ${trip.tripId}`),
    datasets: [
      {
        label: 'Number of Inquiries',
        data: inquiryCounts,
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],  
  };

  // Chart options with dynamic Y-axis scaling
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // Allow to set custom height
    scales: {
      y: {
        beginAtZero: true,
        max: maxInquiryCount > 0 ? maxInquiryCount + 1 : 1, // Dynamic max value
        ticks: {
          stepSize: 1, // Step size of 1 for whole numbers
        },
      },
    },
  };


  // console.log(trip.userSelection.Traveler)
  // console.log(trip.userSelection.budget)
  // console.log(trip.userSelection.location.label)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold mb-6 text-center">Agency Dashboard</h2>
      
      {/* Bar Chart with custom dimensions */}
      <div className="mb-14" style={{ height: '300px', width: '100%' }}>
        <h3 className="text-xl font-semibold mb-4">Enquiry Statistics</h3>
        <Bar data={chartData} options={chartOptions} />
      </div>
      
      <div className="overflow-x-auto">
        {loading ? (
          <div className="text-center">Loading...</div>
        ) : trips.length === 0 ? (
          <div className="text-center text-gray-500">No trips found.</div>
        ) : (
          trips.map((trip) => (
            <div key={trip.tripId} className="mb-4 bg-white border border-gray-200 rounded-md shadow-sm">
              <div
                className="p-4 bg-gray-100 cursor-pointer flex justify-between items-center"
                onClick={() => toggleExpand(trip.tripId)}
              >
                <h3 className="text-lg font-semibold text-gray-800">{trip.tripName || `Trip ${trip.tripId} ${trip.userSelection.location.label} ${trip.userSelection.Traveler} ${trip.userSelection.budget}`}</h3>
                <button className="text-blue-600 font-medium">
                  {expandedTrip === trip.tripId ? 'Hide Inquiries' : 'Show Inquiries'}
                </button>
              </div>
              {expandedTrip === trip.tripId && (
                <div className="p-4 bg-gray-50">
                  {trip.inquiries.length > 0 ? (
                    <table className="min-w-full bg-white border border-gray-200 rounded-md">
                      <thead className="bg-gray-200">
                        <tr>
                          <th className="p-3 border-b text-left">Traveler Name</th>
                          <th className="p-3 border-b text-left">Traveler Email</th>
                          <th className="p-3 border-b text-left">Enquiry Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trip.inquiries.map((inquiry) => (
                          <tr key={inquiry.id} className="hover:bg-gray-100">
                            <td className="p-3 border-b">{inquiry.name}</td>
                            <td className="p-3 border-b">{inquiry.email}</td>
                            <td className="p-3 border-b">{inquiry.inquiryDate}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-gray-500">No Enquiries received for this trip.</p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AgencyDashboard;
