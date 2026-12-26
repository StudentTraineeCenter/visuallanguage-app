import {API_KEY, API_URL, REQUEST_TIMEOUT_MS} from './config';

// The server address starts as API_URL from config.js and can be changed in the app (About & server).
let baseUrl = API_URL;
export const getBaseUrl = () => baseUrl;
export const setBaseUrl = url => {
  baseUrl = (url || API_URL).trim().replace(/\/+$/, '');
};

async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers = {...(options.headers || {})};
    if (API_KEY) {
      headers['X-API-Key'] = API_KEY;
    }
    const res = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    if (!res.ok) {
      let detail = '';
      try {
        detail = (await res.json()).detail || '';
      } catch (e) {
        // the body was not JSON: keep the generic message
      }
      throw new Error(detail || `Server error ${res.status}`);
    }
    return await res.json();
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error('The server did not answer in time.');
    }
    if (e.message === 'Network request failed') {
      throw new Error('Cannot reach the server. Check the Wi-Fi and API_URL in src/config.js.');
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export const getLanguages = () => request('/languages');
export const checkHealth = () => request('/health');
export const getDictionary = () => request('/dictionary');

// filePath: a file on the phone (VisionCamera gives a plain path, not file://)
export function predictPhoto(filePath, lang) {
  const uri = filePath.startsWith('file://') ? filePath : `file://${filePath}`;
  const form = new FormData();
  form.append('file', {uri, name: 'photo.jpg', type: 'image/jpeg'});
  return request(`/predict?lang=${encodeURIComponent(lang)}&top_k=3`, {
    method: 'POST',
    body: form,
  });
}
