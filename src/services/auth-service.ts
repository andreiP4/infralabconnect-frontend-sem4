import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI;

// sends request to our backend with authorization code
// backend then sends a request to identity.fhict.nl/connect/token
// to exchange the code for a token
// and returns the token to the frontend

export async function exchangeCodeForToken(code: string) {
  const response = await axios.get(`${API_URL}auth/exchange`, {
    params: {
      code: code,
    },
  });
  return response.data;
}

export function redirectToLogin() {
  const authorizationUrl = new URL(
    "https://identity.fhict.nl/connect/authorize",
  );
  authorizationUrl.searchParams.append("client_id", CLIENT_ID);
  authorizationUrl.searchParams.append("redirect_uri", REDIRECT_URI);
  authorizationUrl.searchParams.append("scope", "fhict fhict_personal openid"); // more can be added
  authorizationUrl.searchParams.append("response_type", "code");
  window.location.href = authorizationUrl.toString();
}
