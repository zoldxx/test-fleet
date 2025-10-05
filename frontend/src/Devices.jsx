import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: "", type: "", owner_id: "" });
  const [editingId, setEditingId] = useState(null);

  const [typeFilter, setTypeFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const devs = await fetch("http://localhost:4000/devices").then(res => res.json());
    const emps = await fetch("http://localhost:4000/employees").then(res => res.json());
    setDevices(devs);
    setEmployees(emps);
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
  if (!form.name || form.name.length < 2 || form.name.length > 50 || !/^[a-zA-Z0-9\s\-]+$/.test(form.name)) {
    alert("Le nom du device doit contenir 2 à 50 caractères et ne pas avoir de caractères spéciaux.");
    return;
  }

  if (!form.type) {
    alert("Veuillez sélectionner un type.");
    return;
  }

  if (!form.owner_id) {
    alert("Veuillez sélectionner un propriétaire.");
    return;
  }

  if (editingId) {
    await fetch(`http://localhost:4000/devices/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
  } else {
    await fetch("http://localhost:4000/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
  }

  await loadData();
  setForm({ name: "", type: "", owner_id: "" });
  setEditingId(null);
};

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce device ?")) return;
    await fetch(`http://localhost:4000/devices/${id}`, { method: "DELETE" });
    await loadData();
  };

  const handleEdit = (device) => {
    setForm({
      name: device.name,
      type: device.type,
      owner_id: device.owner_id,
    });
    setEditingId(device.id);
  };

  const filteredDevices = devices.filter(d => {
    return (
      (typeFilter ? d.type === typeFilter : true) &&
      (ownerFilter ? d.owner_id === parseInt(ownerFilter) : true)
    );
  });

  const types = [...new Set(devices.map(d => d.type))];

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Device Management</h2>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Device Name"
          value={form.name}
          onChange={e => handleChange("name", e.target.value)}
          className="border rounded px-4 py-2 flex-1"
        />
        <select
          value={form.type}
          onChange={e => handleChange("type", e.target.value)}
          className="border rounded px-4 py-2 flex-1"
        >
          <option value="">Select Type</option>
          <option value="Laptop">Laptop</option>
          <option value="Peripheral">Peripheral</option>
          <option value="Display">Display</option>
        </select>
        <select
          value={form.owner_id}
          onChange={e => handleChange("owner_id", e.target.value)}
          className="border rounded px-4 py-2 flex-1"
        >
          <option value="">Select Owner</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
          free
        </select>
        <button
          onClick={handleSubmit}
          className="bg-black text-white px-4 rounded"
        >
          {editingId ? "Update Device" : "+ Add Device"}
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="border rounded px-4 py-2 flex-1"
        >
          <option value="">All Types</option>
          {types.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={ownerFilter}
          onChange={e => setOwnerFilter(e.target.value)}
          className="border rounded px-4 py-2 flex-1"
        >
          <option value="">All Owners</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </select>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b bg-gray-50">
            <th className="text-left px-6 py-4 font-medium text-gray-600">Name</th>
            <th className="text-left px-6 py-4 font-medium text-gray-600">Type</th>
            <th className="text-left px-6 py-4 font-medium text-gray-600">Owner</th>
            <th className="text-right px-6 py-4 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredDevices.map(d => (
            <tr key={d.id} className="border-b hover:bg-gray-50">
              <td className="px-6 py-4">{d.name}</td>
              <td className="px-6 py-4">{d.type}</td>
              <td className="px-6 py-4">{employees.find(emp => emp.id === d.owner_id)?.name || "—"}</td>
              <td className="px-6 py-4 text-right flex justify-end gap-3">
                <button
                  onClick={() => handleEdit(d)}
                  className="p-2 hover:bg-gray-100"
                >
                  <Pencil size={18} className="text-gray-700" />
                </button>
                <button
                  onClick={() => handleDelete(d.id)}
                  className="p-2 hover:bg-gray-100"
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


