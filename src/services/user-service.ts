import axios from "axios";

const API_URL = "http://localhost:8080/";

export async function getUsers() {
  const response = await axios.get(`${API_URL}users`);
  return response.data;
}

export async function getCertificates() {
  const response = await axios.get(`${API_URL}certificates`);
  return response.data;
}

export async function getServerCertificates() {
  const response = await axios.get(`${API_URL}server_certs`);
  return response.data;
}

export async function getConfigs() {
  const response = await axios.get(`${API_URL}openvpn_config`);
  return response.data;
}

export async function getCertificateAuthorities() {
  const response = await axios.get(`${API_URL}ca`);
  return response.data;
}

export async function getFile(email: string) {
  try {
    const response = await axios.post(
      `${API_URL}get_file`,
      { email },
      { responseType: "blob" },
    );
    const blob = new Blob([response.data], {
      type: response.headers["content-type"],
    });
    const url = window.URL.createObjectURL(blob);
    return url;
  } catch (error) {
    console.error("Error downloading file:", error);
  }
}
