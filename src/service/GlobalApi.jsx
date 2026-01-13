import axios from "axios";

const BASE_URL = 'https://places.googleapis.com/v1/places:searchText';


const config={
    headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': 'AIzaSyBQt_uwdJJimsn9ZPulwvMjog81LTwIN0s', // Ensure API key is correct
        'X-Goog-FieldMask': ['places.photos','places.displayName','places.id'] // String format for field mask
    }
}


export const GetPlaceDetails = (data) => axios.post(BASE_URL, data, config)

export const PHOTO_REF_URL='https://places.googleapis.com/v1/{NAME}/media?maxHeightPx=600&maxWidthPx=600&key=AIzaSyBQt_uwdJJimsn9ZPulwvMjog81LTwIN0s'   