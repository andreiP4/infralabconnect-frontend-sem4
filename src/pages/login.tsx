import { useEffect, useState } from "react";
import {
  exchangeCodeForToken,
  redirectToLogin,
} from "../services/auth-service";
import ConfigFileCard from "../components/config-file-card";

const Login = () => {
  const [response, setResponse] = useState(null);

  useEffect(() => {
    const fetchToken = async () => {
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
        } catch (error) {
          console.error("Error:", error);
        }
      }
    };

    fetchToken();
  }, []);

  return response ? (
    <div>
      <p>{JSON.stringify(response)}</p>
      <ConfigFileCard />
    </div>
  ) : (
    <p>Loading ...</p>
  );
};

export default Login;
