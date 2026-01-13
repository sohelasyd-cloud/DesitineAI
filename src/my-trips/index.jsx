import { db } from '@/service/firebaseConfig'
import { collection, getDocs, query, where } from 'firebase/firestore'
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import UserTripCardItem from './components/UserTripCardItem'

const MyTrips = () => {

    useEffect(() => {
        GetUserTrips()
    }, [])

    const navigation = useNavigate()

    const [userTrips, setUserTrips] = useState([])

    const GetUserTrips = async () => {
        const user = JSON.parse(localStorage.getItem('user'))

        if (!user) {
            navigation('/')
            return
        }
        const q = query(collection(db, 'AITrips'), where('userEmail', '==', user?.email))
        const querySnapshot = await getDocs(q)
        setUserTrips([])
        querySnapshot.forEach((doc) => {
            console.log(doc.id, '=>', doc.data())
            setUserTrips(prevVal => [...prevVal, doc.data()])
        })
    }

    return (
        <div className="px-10 md:px-32 lg:px-56 xl:px-5 pt-10 bg-gradient-to-r from-[#dae2f8] to-[#d6a4a4] dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
            <h2 className="font-bold text-3xl">My Trips</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mt-10">
                {userTrips?.length > 0 ? userTrips.map((trip, index) => (
                    <UserTripCardItem trip={trip} className="w-[450px] h-[350px]" key={index} />
                )) : [1, 2, 3, 4, 5, 6].map((item, index) => (
                    <div key={index} className="h-[300px] w-full bg-slate-200 dark:bg-slate-700 animate-pulse rounded-xl"></div>
                ))}
            </div>
        </div>
    )
}

export default MyTrips
