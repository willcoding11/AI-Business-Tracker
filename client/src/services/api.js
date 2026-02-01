const API_BASE = '/api';

export async function uploadCSV(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    throw new Error('Failed to upload file');
  }

  return response.json();
}

export async function researchBusiness(businessName) {
  const response = await fetch(`${API_BASE}/research`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ businessName })
  });

  if (!response.ok) {
    throw new Error('Failed to research business');
  }

  return response.json();
}

export async function sendChatMessage(message, businesses) {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message, businesses })
  });

  if (!response.ok) {
    throw new Error('Failed to send chat message');
  }

  return response.json();
}
