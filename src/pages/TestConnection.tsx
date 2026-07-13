import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000/api";

const TestConnection = () => {
  const [message, setMessage] = useState(
    "Checking backend connection..."
  );

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch(
          `${API_URL}/test`
        );

        if (!response.ok) {
          throw new Error(
            `Backend returned ${response.status}`
          );
        }

        const data = await response.json();

        setMessage(data.message);
      } catch (error) {
        console.error(error);

        setMessage(
          "Frontend is not connected to backend"
        );
      }
    };

    checkConnection();
  }, []);

  return (
    <div style={{ padding: "30px" }}>
      <h1>Connection Test</h1>

      <p>{message}</p>
    </div>
  );
};

export default TestConnection;