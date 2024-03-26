import { useEffect, useState } from "react";
import { getServerCertificates } from "../services/user-service";
import Table from "../components/table";

export default function ServerCertificatesPage() {
  const [serverCertificates, setServerCertificates] = useState([]);

  const columns = [
    { id: "refid", header: "Ref ID" },
    { id: "descr", header: "Description" },
  ];

  useEffect(() => {
    const fetchServerCertificates = async () => {
      const configs = await getServerCertificates();
      setServerCertificates(configs);
    };

    fetchServerCertificates();
  }, []);

  return <Table data={serverCertificates} columns={columns} />;
}
