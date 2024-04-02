import axios from "axios";

const API_URL = "http://localhost:8080/user";
const API_URL1 = "http://localhost:8080/teacher";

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
  const response = await axios.post(
    `${API_URL1}get_file`,
    { email },
    { responseType: "blob" },
  );

  const blob = new Blob([response.data], {
    type: response.headers["content-type"],
  });

  return window.URL.createObjectURL(blob);
}
