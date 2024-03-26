import { useEffect, useState } from "react";
import { getUsers } from "../services/user-service";
import Table from "../components/table";

export default function UserPage() {
  const [users, setUsers] = useState([]);

  const columns = [
    { id: "email", header: "Email" },
    { id: "vpnid", header: "VPN ID" },
  ];

  useEffect(() => {
    const fetchUsers = async () => {
      const users = await getUsers();
      setUsers(users);
    };

    fetchUsers();
  }, []);

  return <Table data={users} columns={columns} />;
}
