import { useEffect, useState } from "react";
import { getFile } from "../services/user-service";

export default function ConfigFileCard() {
  const [fileUrl, setFileUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    const fetchServerCertificates = async () => {
      try {
        const fileUrl = await getFile("max.cornelissen@student.fontys.nl"); // hardcoded email
        if (fileUrl) setFileUrl(fileUrl);
      } catch (error) {
        console.error(error);
      }
    };

    fetchServerCertificates();
  }, []);

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-96 m-4 px-4 py-5">
      <div className="md:flex md:flex-col">
        <div className="md:flex-shrink-0 pb-6">
          <img
            className="h-6 object-cover justify-end"
            src="../src/assets/openvpn-logo.png"
            alt="OpenVPN Config"
          />
        </div>
        <div>
          <p className="text-gray-500 pb-4">
            Download your .ovpn configuration file.
          </p>
          {fileUrl && (
            <a
              href={fileUrl}
              download="openvpn_config.ovpn"
              className="text-white bg-cyan-700 hover:bg-cyan-800 px-3 py-2 rounded-md mr-2 hover:cursor-pointer"
            >
              Download
            </a>
          )}
          <a
            download
            className="text-cyan-700 border border-cyan-700 hover:bg-cyan-700/10 hover:cursor-pointer px-3 py-2 rounded-md"
          >
            Preview
          </a>
        </div>
      </div>
    </div>
  );
}
