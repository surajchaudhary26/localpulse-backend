import apiClient from './apiClient.js';

export async function identifyPlant(imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await apiClient.post('/plant/identify', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data?.data;
}

