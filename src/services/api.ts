import axios from 'axios'
// Backend integration point: set VITE_API_URL to the FastAPI server. Never put secrets in frontend code.
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL??'http://localhost:8000/api/v1',timeout:10000})
