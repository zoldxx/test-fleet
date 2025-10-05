import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: "", role: "" });
  const [editingId, setEditingId] = useState(null);

  const [isCustomRole, setIsCustomRole] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await fetch("http://localhost:4000/employees").then(res => res.json());
    setEmployees(data);
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };


  const handleSubmit = async () => {
  if (!form.name || form.name.length < 2 || form.name.length > 50 || !/^[a-zA-Z0-9\s\-]+$/.test(form.name)) {
    alert("Le nom doit contenir 2 à 50 caractères et ne pas avoir de caractères spéciaux.");
    return;
  }

  if (!form.role || form.role.length < 2 || form.role.length > 50 || !/^[a-zA-Z0-9\s\-]+$/.test(form.role)) {
    alert("Le rôle doit contenir 2 à 50 caractères et ne pas avoir de caractères spéciaux.");
    return;
  }

  if (editingId) {
    await fetch(`http://localhost:4000/employees/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
  } else {
    await fetch("http://localhost:4000/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
  }

  await loadData();
  setForm({ name: "", role: "" });
  setEditingId(null);
  setIsCustomRole(false);
};


  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cet employé ?")) return;
    await fetch(`http://localhost:4000/employees/${id}`, { method: "DELETE" });
    await loadData();
  };

  const handleEdit = (emp) => {
    setForm({ name: emp.name, role: emp.role });
    setEditingId(emp.id);

    const predefined = ["Developer", "Designer", "Product Manager", "QA Engineer", "DevOps Engineer"];
    setIsCustomRole(!predefined.includes(emp.role));
  };

  const filteredEmployees = employees.filter(emp => {
    return (
      emp.name.toLowerCase().includes(search.toLowerCase()) &&
      (roleFilter ? emp.role === roleFilter : true)
    );
  });

  const roles = [...new Set(employees.map(e => e.role))];

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Employee Management</h2>






      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Employee Name"
          value={form.name}
          onChange={e => handleChange("name", e.target.value)}
          className="border rounded px-4 py-2 flex-1"
        />

        <div className="flex flex-1 gap-2">
          <select
            value={
              isCustomRole
                ? "other"
                : [
                  "Developer",
                  "Designer",
                  "Product Manager",
                  "QA Engineer",
                  "DevOps Engineer",
                  "Marketing Specialist",
                  "Customer Support",
                  "Data Analyst",
                ].includes(form.role)
                  ? form.role
                  : ""
            }
            onChange={e => {
              const value = e.target.value;
              if (value === "other") {
                setIsCustomRole(true);
                handleChange("role", ""); 
              } else {
                setIsCustomRole(false);
                handleChange("role", value);
              }
            }}
            className="border rounded px-4 py-2 flex-1"
          >
            <option value="">-- Select a role --</option>
            <option value="Developer">Developer</option>
            <option value="Designer">Designer</option>
            <option value="Product Manager">Product Manager</option>
            <option value="QA Engineer">QA Engineer</option>
            <option value="DevOps Engineer">DevOps Engineer</option>
            <option value="Marketing Specialist">Marketing Specialist</option>
            <option value="Customer Support">Customer Support</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="other">Other...</option>
          </select>

          {isCustomRole && (
            <input
              type="text"
              placeholder="Enter custom role"
              value={form.role}
              onChange={e => handleChange("role", e.target.value)}
              className="border rounded px-4 py-2 flex-1"
            />
          )}
        </div>

        <button
          onClick={handleSubmit}
          className="bg-black text-white px-4 rounded"
        >
          {editingId ? "Update Employee" : "+ Add Employee"}
        </button>
      </div>


      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Search by name"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border rounded px-4 py-2 flex-1"
        />
        <div className="relative">
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="border rounded px-4 py-2 pr-8 bg-white"
          >
            <option value="">All Roles</option>
            {roles.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

        </div>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b bg-gray-50">
            <th className="text-left px-6 py-4 font-medium text-gray-600">Name</th>
            <th className="text-left px-6 py-4 font-medium text-gray-600">Role</th>
            <th className="text-right px-6 py-4 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredEmployees.map(emp => (
            <tr key={emp.id} className="border-b hover:bg-gray-50">
              <td className="px-6 py-4">{emp.name}</td>
              <td className="px-6 py-4">{emp.role}</td>
              <td className="px-6 py-4 text-right flex justify-end gap-3">
                <button
                  onClick={() => handleEdit(emp)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Pencil size={18} className="text-gray-700" />
                </button>
                <button
                  onClick={() => handleDelete(emp.id)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Trash2 size={18} className="text-gray-700" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}