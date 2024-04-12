import { useEffect, useState } from "react";
import {
  exchangeCodeForToken,
  redirectToLogin,
} from "../services/auth-service";
import ConfigFileCard from "../components/config-file-card";
import { TokenResponse } from "../types/token-response";
import { getFontysUser } from "../services/user-service";

const Login = () => {
  const [response, setResponse] = useState<TokenResponse | null>(null);
  const [user, setUser] = useState<any | null>(null); // TODO: replace with proper user type
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchToken = async () => {
      setIsLoading(true);

      // Parse the code from the URL
      const urlParams = new URLSearchParams(window.location.search);
      const authorizationCode = urlParams.get("code");

      if (!authorizationCode) {
        redirectToLogin();
      } else {
        // Exchange the code for an access token via backend
        try {
          const response = await exchangeCodeForToken(authorizationCode);
          setResponse(response);

          window.history.replaceState({}, document.title, "/");

          const user = await getFontysUser();
          setUser(user);
        } catch (error) {
          console.error("Error:", error);
        }
      }
      setIsLoading(false);
    };

    fetchToken();
  }, []);

  if (isLoading) {
    return <p>Loading...</p>;
  }

  return (
    <>
      {user && (
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-96 m-4 px-4 py-5 border">
          <h2 className="text-lg font-bold mb-2">Token info:</h2>
          <p>Name: {user.displayName}</p>
          <p>Email: {user.mail}</p>
          <p>Title: {user.title}</p>
          <p>Personal title: {user.personalTitle}</p>
        </div>
      )}
      {response && (
        <>
          <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-96 m-4 px-4 py-5 border">
            <h2 className="text-lg font-bold mb-2">Token info:</h2>
            <p>Access token: {response.access_token}</p>
            <p>Token type: {response.token_type}</p>
            <p>Expires in: {response.expires_in}</p>
            <p>ID token (refresh token?): {response.id_token}</p>
          </div>
          <ConfigFileCard />
        </>
      )}
    </>
  );
};

export default Login;
