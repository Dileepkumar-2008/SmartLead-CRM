
import { useEffect, useState } from "react";
import API from "../services/api";

import {
  Plus,
  Trash2,
  Pencil,
  X,
  Download,
  FileSpreadsheet
} from "lucide-react";

import {
  exportCSV,
  exportExcel
} from "../utils/exportdata";

function Leads() {
  const [leads, setLeads] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    company: "",
    source: "Website",
    status: "New",
    notes: ""
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH LEADS
  const fetchLeads = async () => {
    try {
      const { data } = await API.get("/leads");
      setLeads(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load leads");
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // HANDLE INPUTS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD OR UPDATE LEAD
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        await API.put(`/leads/${editingId}`, form);
      } else {
        await API.post("/leads", form);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchLeads();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save lead");
    }
  };

  // EDIT LEAD
  const editLead = (lead) => {
    setForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      company: lead.company || "",
      source: lead.source || "Website",
      status: lead.status || "New",
      notes: lead.notes || ""
    });

    setEditingId(lead._id);
    setShowForm(true);
  };

  // DELETE LEAD
  const deleteLead = async (id) => {
    if (!window.confirm("Delete this lead?")) return;

    try {
      await API.delete(`/leads/${id}`);
      await fetchLeads();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete lead");
    }
  };

  // SEARCH LEADS
  const filteredLeads = leads.filter((lead) =>
    `${lead.name} ${lead.email} ${lead.company}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // PREPARE EXPORT DATA
  const leadExportData = filteredLeads.map((lead) => ({
    Name: lead.name || "",
    Email: lead.email || "",
    Phone: lead.phone || "",
    Company: lead.company || "",
    Source: lead.source || "",
    Status: lead.status || "",
    Notes: lead.notes || "",
    Created: lead.createdAt
      ? new Date(lead.createdAt).toLocaleDateString()
      : ""
  }));

  return (
    <div>
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Leads</h1>
          <p className="text-slate-500">
            Manage your business enquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportCSV(leadExportData, "SmartLead-Leads")}
            className="flex items-center gap-2 border px-4 py-3 rounded-lg hover:bg-slate-100"
          >
            <Download size={18} />
            CSV
          </button>

          <button
            onClick={() => exportExcel(leadExportData, "SmartLead-Leads")}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700"
          >
            <FileSpreadsheet size={18} />
            Excel
          </button>

          <button
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Lead
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-4">
          {error}
        </p>
      )}

      {/* SEARCH */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search leads..."
        className="w-full md:w-80 p-3 border rounded-lg mb-6 bg-white"
      />

      {/* ADD / EDIT FORM */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-xl border mb-6"
        >
          <div className="flex justify-between mb-5">
            <h2 className="text-xl font-bold">
              {editingId ? "Edit Lead" : "Add New Lead"}
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {["name", "email", "phone", "company"].map((field) => (
              <input
                key={field}
                name={field}
                required={field === "name"}
                type={field === "email" ? "email" : "text"}
                value={form[field]}
                onChange={handleChange}
                placeholder={field.toUpperCase()}
                className="border p-3 rounded-lg"
              />
            ))}

            <select
              name="source"
              value={form.source}
              onChange={handleChange}
              className="border p-3 rounded-lg"
            >
              <option>Website</option>
              <option>WhatsApp</option>
              <option>Referral</option>
              <option>Social Media</option>
            </select>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="border p-3 rounded-lg"
            >
              {["New", "Contacted", "Interested", "Converted", "Lost"].map(
                (status) => (
                  <option key={status}>{status}</option>
                )
              )}
            </select>

            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Notes"
              className="border p-3 rounded-lg md:col-span-2"
            />
          </div>

          <button className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
            {editingId ? "Update Lead" : "Save Lead"}
          </button>
        </form>
      )}

      {/* LEADS TABLE */}
      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-left min-w-[650px]">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Company</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredLeads.map((lead) => (
              <tr key={lead._id} className="border-t">
                <td className="p-4 font-medium">{lead.name}</td>
                <td className="p-4">{lead.email}</td>
                <td className="p-4">{lead.company}</td>

                <td className="p-4">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                    {lead.status}
                  </span>
                </td>

                <td className="p-4">
                  <div className="flex gap-3">
                    <button
                      onClick={() => editLead(lead)}
                      className="text-blue-600"
                      aria-label="Edit lead"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => deleteLead(lead._id)}
                      className="text-red-600"
                      aria-label="Delete lead"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredLeads.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-500">
                  No leads found. Add your first lead.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Leads;
