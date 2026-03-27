import apiClient from './apiClient.js';

export async function fetchHistory() {
  const response = await apiClient.get('/history');
  return response.data?.data || [];
}

export async function deleteHistoryItem(id) {
  await apiClient.delete(`/history/${id}`);
}

