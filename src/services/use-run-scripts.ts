import { useState } from "react";
import axios from "axios";

const useRunScripts = () => {
  const [error, setError] = useState<Error | null>(null);
  const [isPending, setIsPending] = useState(false);

  const runScripts = async () => {
    setIsPending(true);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("Access_token")}`,
        },
      };
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}teacher/run-scripts`,
        config
      );
      console.log(response.data);
    } catch (error) {
      console.error(error);
      setError(error as Error);
    } finally {
      setIsPending(false);
    }
  };

  return { error, isPending, runScripts };
};

export default useRunScripts;
