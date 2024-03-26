import { useEffect, useState } from "react";
import { getCertificates } from "../services/user-service";
import Table from "../components/table";

export default function CertificatePage() {
  const [certificates, setCertificates] = useState([]);

  const columns = [
    { id: "refid", header: "Ref ID" },
    { id: "descr", header: "Description" },
    { id: "type", header: "Type" },
    { id: "cert", header: "Certificate" },
    { id: "prvkey", header: "Private key" },
  ];

  useEffect(() => {
    const fetchCertificates = async () => {
      const certificates = await getCertificates();
      setCertificates(certificates);
    };

    fetchCertificates();
  }, []);

  return <Table data={certificates} columns={columns} />;
}
