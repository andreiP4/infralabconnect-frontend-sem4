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
