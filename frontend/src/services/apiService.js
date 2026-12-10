import axios from 'axios';

// Create an axios instance pointing directly to the backend to bypass Vite proxy limits
const api = axios.create({
  baseURL: 'http://localhost:8000/api'
});

/**
 * Image Generation
 */
export async function generateFinalImage(base64Image, theme, userName = '', gender = 'Male', userPhone = '', guestId = null) {
  try {
    console.log(`🚀 Requesting image generation for theme: ${theme.title}`);
    
    const response = await api.post('/generate-image', {
      base64Image,
      themeTitle: theme.title,
      themeDesc: theme.desc || '',
      prompt: theme.prompt || null,
      userName,
      userPhone,
      gender,
      guestId: guestId ? Number(guestId) : null
    });
    
    // Return both the URL, processing time, and token usage metadata
    return {
      imageUrl: response.data.imageUrl,
      geminiProcessingTime: response.data.geminiProcessingTime,
      usage: response.data.usage
    };
  } catch (error) {
    console.error("Image Generation API Error:", error);
    throw error;
  }
}

export async function fetchGeneratedImages() {
  const response = await api.get('/images');
  return response.data.images || [];
}

export async function createGuest({ name, phone, gender }) {
  const response = await api.post('/guests', { name, phone, gender });
  return response.data.guest;
}

export async function fetchGuests() {
  const response = await api.get('/guests');
  return response.data.guests || [];
}

export async function updateGuest(id, data) {
  const response = await api.put(`/guests/${id}`, data);
  return response.data.guest;
}

export async function deleteGuest(id) {
  const response = await api.delete(`/guests/${id}`);
  return response.data;
}
