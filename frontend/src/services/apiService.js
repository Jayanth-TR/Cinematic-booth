import axios from 'axios';

// Use relative /api path so Vite proxies to backend cleanly on both localhost and LAN IPs
const api = axios.create({
  baseURL: '/api'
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
      cloudinaryUrl: response.data.cloudinaryUrl || '',
      qrCodeUrl: response.data.qrCodeUrl || '',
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

export async function fetchImageQr(filename) {
  const response = await api.post(`/images/${encodeURIComponent(filename)}/qr`);
  return response.data;
}

export async function fetchLatestDslrImage(includeBase64 = true) {
  const response = await api.get(`/dslr/latest?include_base64=${includeBase64}`);
  return response.data;
}

export async function fetchDslrImages() {
  const response = await api.get('/dslr/images');
  return response.data.images || [];
}

export async function fetchDslrImageBase64(filename) {
  const response = await api.get(`/dslr/image/${encodeURIComponent(filename)}`);
  return response.data;
}

export async function deleteDslrImage(filename) {
  const response = await api.delete(`/dslr/${encodeURIComponent(filename)}`);
  return response.data;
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
