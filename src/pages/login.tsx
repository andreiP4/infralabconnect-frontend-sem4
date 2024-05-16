import { useEffect, useState } from "react";
import {
  authorize,
  exchangeCodeForToken,
  redirectToLogin,
} from "../services/auth-service";
import ConfigFileCard from "../components/config-file-card";
import { TokenResponse } from "../types/token-response";

const Login = () => {
  const [response, setResponse] = useState<TokenResponse | null>(null);
  const [user, setUser] = useState<any | null>(null); // TODO: replace with proper user type
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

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

          try {
            const response = await authorize();
            setUser(response);
          } catch (error) {
            if (error instanceof Error) {
              setError(error);
            } else {
              setError(new Error("An unknown error occurred"));
            }
          }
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

  if (error) {
    return <p>{error.message}</p>;
  }

  return (
    <>
      {user && (
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-96 m-4 px-4 py-5 border flex flex-col gap-2">
          <p>Name: {user.displayName}</p>
          <p>Email: {user.mail}</p>
          <p>Title: {user.title}</p>
          <p>Personal title: {user.personalTitle}</p>
        </div>
      )}
      {response && (
        <>
          <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-96 m-4 px-4 py-5 border flex flex-col gap-2">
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
