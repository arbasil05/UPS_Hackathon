const BILLING_API_URL = import.meta.env.VITE_BILLING_API_URL || 'http://localhost:5000';
const PAYMENT_API_URL = import.meta.env.VITE_PAYMENT_API_URL || 'http://localhost:5001';

/**
 * Custom fetch client that automatically includes credentials (cookies)
 * and handles JSON parsing and basic error throwing.
 */
async function fetchClient(endpoint, options = {}, isPaymentService = false) {
  const baseUrl = isPaymentService ? PAYMENT_API_URL : BILLING_API_URL;
  const url = `${baseUrl}${endpoint}`;

  const defaultOptions = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // Merge headers appropriately
  const headers = { ...defaultOptions.headers, ...options.headers };

  // If we are sending FormData (e.g. file uploads) or no body, we might not want application/json
  if (options.body && options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers,
  };

  const response = await fetch(url, finalOptions);

  // For responses where we expect a blob (like PDF)
  if (options.responseType === 'blob') {
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }
    return response.blob();
  }

  // Handle standard JSON response
  let data;
  try {
    const text = await response.text();
    data = text ? JSON.parse(text) : {};
  } catch (error) {
    // If not valid JSON, just return empty object or text
    data = {};
  }

  if (!response.ok) {
    const errorMessage = data.message || data.error || `Error ${response.status}: ${response.statusText}`;
    throw new Error(errorMessage);
  }

  return data;
}

export const billingClient = {
  get: (endpoint, options) => fetchClient(endpoint, { ...options, method: 'GET' }, false),
  post: (endpoint, body, options) => fetchClient(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }, false),
  patch: (endpoint, body, options) => fetchClient(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) }, false),
  delete: (endpoint, options) => fetchClient(endpoint, { ...options, method: 'DELETE' }, false),
};

export const paymentClient = {
  get: (endpoint, options) => fetchClient(endpoint, { ...options, method: 'GET' }, true),
  post: (endpoint, body, options) => fetchClient(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }, true),
  patch: (endpoint, body, options) => fetchClient(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) }, true),
  delete: (endpoint, options) => fetchClient(endpoint, { ...options, method: 'DELETE' }, true),
};
