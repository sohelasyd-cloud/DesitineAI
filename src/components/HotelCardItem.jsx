import React from 'react'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { PHOTO_REF_URL } from '@/service/GlobalApi'
import { GetPlaceDetails } from '@/service/GlobalApi'

const HotelCardItem = ({hotel}) => {


    const [photoUrl, setPhotoUrl] = useState()

    useEffect(()=>{
      hotel&&GetPlacePhoto()
    }, [hotel])
  
    const GetPlacePhoto=async()=>{
      const data = {
        textQuery:hotel?.hotelName
      }
  
      const result = await GetPlaceDetails(data).then(res=>{
        const PhotoURL=PHOTO_REF_URL.replace('{NAME}', res.data.places[0].photos[3].name)
        setPhotoUrl(PhotoURL)
      })
    }
  

  return (
    <Link to={'https://www.google.com/maps/search/?api=1&query='+hotel?.hotelName} target="_blank">
    <div className='hover:scale-105 transition-all cursor-pointer'>
        <img src={photoUrl} className='rounded-xl h-[300px] w-full object-cover'/>
        <div className='my-3'>
            <h2 className='font-medium '>{hotel.hotelName}</h2>
            <h2 className='text-xs text-gray-500'>📍 {hotel?.hotelAddress}</h2>
            <h2 className='text-sm text-gray-500'>💰 {hotel?.priceRange}</h2>
            <h2 className='text-sm text-gray-500'>⭐ {hotel?.rating}</h2>
        </div>
    </div>
    </Link>
  )
}

export default HotelCardItem