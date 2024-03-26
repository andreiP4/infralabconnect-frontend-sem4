import { useEffect, useState } from "react";
import { getCertificateAuthorities } from "../services/user-service";
import Table from "../components/table";

export default function CertificateAuthorityPage() {
  const [certificateAuthorities, setCertificateAuthorities] = useState([]);

  const columns = [
    { id: "refid", header: "Ref ID" },
    { id: "descr", header: "Description" },
    { id: "serial", header: "Serial" },
    { id: "cert", header: "Certificate" },
    { id: "prvkey", header: "Private key" },
    { id: "trust", header: "Trust" },
    { id: "randomserial", header: "Random serial" },
  ];

  useEffect(() => {
    const fetchCertificateAuthorities = async () => {
      const certificateAuthorities = await getCertificateAuthorities();
      setCertificateAuthorities(certificateAuthorities);
    };

    fetchCertificateAuthorities();
  }, []);

  return <Table data={certificateAuthorities} columns={columns} />;
}
