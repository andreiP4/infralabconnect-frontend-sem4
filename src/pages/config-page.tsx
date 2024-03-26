import { useEffect, useState } from "react";
import { getConfigs } from "../services/user-service";
import Table from "../components/table";

export default function ConfigPage() {
  const [configs, setConfigs] = useState([]);

  const columns = [
    { id: "vpnid", header: "VPN ID" },
    { id: "caref", header: "CA reference" },
    { id: "certref", header: "Certificate reference" },
    { id: "description", header: "Description" },
    { id: "data_ciphers", header: "Data ciphers" },
    { id: "tls", header: "TLS" },
    { id: "data_ciphers_fallback", header: "Data ciphers fallback" },
    { id: "digest", header: "Digest" },
    { id: "dev_mode", header: "Dev mode" },
    { id: "protocol", header: "Protocol" },
    { id: "localport", header: "Local port" },
  ];

  useEffect(() => {
    const fetchConfigs = async () => {
      const configs = await getConfigs();
      setConfigs(configs);
    };

    fetchConfigs();
  }, []);

  return <Table data={configs} columns={columns} />;
}
