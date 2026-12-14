// Address of the Visual Language API (the "gateway", port 8080).
//   Android emulator -> your computer:     http://10.0.2.2:8080
//   Real phone on the same Wi-Fi:          http://<your computer's IP>:8080   (find it with `ipconfig` -> IPv4 Address)
//   The consultant's server (later):       http://<server address>:8080
export const API_URL = 'http://192.168.0.10:8080';

// Only needed if the server was started with an API_KEY.
export const API_KEY = '';

export const SCAN_INTERVAL_MS = 2500; // "Auto scan": one photo every 2.5 seconds
export const REQUEST_TIMEOUT_MS = 20000;
