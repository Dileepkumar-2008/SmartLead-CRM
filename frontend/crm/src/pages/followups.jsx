
import { useEffect, useState } from "react";
import API from "../services/api";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  CheckCircle,
  Clock,
  Download,
  FileSpreadsheet
} from "lucide-react";

import {
  exportCSV,
  exportExcel
} from "../utils/exportdata";

function FollowUps() {
  const [followUps, setFollowUps] = useState([]);
  const [leads, setLeads] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    leadId: "",
    title: "",
    message: "",
    dueDate: ""
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH DATA
  const fetchData = async () => {
    try {
      setLoading(true);

      const [followUpResponse, leadResponse] = await Promise.all([
        API.get("/followups"),
        API.get("/leads")
      ]);

      setFollowUps(followUpResponse.data);
      setLeads(leadResponse.data);
      setError("");

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD OR UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        await API.put(`/followups/${editingId}`, form);
      } else {
        await API.post("/followups", form);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchData();

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save follow-up"
      );
    }
  };

  // EDIT
  const editFollowUp = (item) => {
    setForm({
      leadId: item.leadId?._id || "",
      title: item.title || "",
      message: item.message || "",
      dueDate: item.dueDate
        ? new Date(
            new Date(item.dueDate).getTime() -
            new Date(item.dueDate).getTimezoneOffset() * 60000
          ).toISOString().slice(0, 16)
        : ""
    });

    setEditingId(item._id);
    setShowForm(true);
  };

  // MARK COMPLETED OR PENDING
  const toggleStatus = async (item) => {
    try {
      await API.put(`/followups/${item._id}`, {
        status: item.status === "Completed"
          ? "Pending"
          : "Completed"
      });

      await fetchData();

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update status"
      );
    }
  };

  // DELETE
  const deleteFollowUp = async (id) => {
    if (!window.confirm("Delete this follow-up?")) return;

    try {
      await API.delete(`/followups/${id}`);
      await fetchData();

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete follow-up"
      );
    }
  };

  // DATE HELPERS
  const isOverdue = (item) => {
    return (
      item.status === "Pending" &&
      new Date(item.dueDate) < new Date()
    );
  };

  // STATISTICS
  const pendingCount = followUps.filter(
    (item) => item.status === "Pending"
  ).length;

  const completedCount = followUps.filter(
    (item) => item.status === "Completed"
  ).length;

  const overdueCount = followUps.filter(
    isOverdue
  ).length;

  // SEARCH AND FILTER
  const filteredFollowUps = followUps.filter((item) => {
    const leadName = item.leadId?.name || "";

    const matchesSearch =
      `${item.title} ${leadName} ${item.message || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Overdue" && isOverdue(item)) ||
      item.status === filter;

    return matchesSearch && matchesFilter;
  });

  // PREPARE EXPORT DATA
  const followUpExportData = filteredFollowUps.map((item) => ({
    Task: item.title || "",
    Lead: item.leadId?.name || "Lead unavailable",
    Message: item.message || "",
    DueDate: item.dueDate
      ? new Date(item.dueDate).toLocaleString()
      : "",
    Status: isOverdue(item) ? "Overdue" : item.status || "",
    Created: item.createdAt
      ? new Date(item.createdAt).toLocaleDateString()
      : ""
  }));

  return (
    <div>

      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

        <div>
          <h1 className="text-3xl font-bold">
            Follow-ups
          </h1>

          <p className="text-slate-500 mt-2">
            Manage customer follow-up tasks and reminders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          {/* CSV EXPORT */}
          <button
            onClick={() =>
              exportCSV(followUpExportData, "SmartLead-FollowUps")
            }
            className="flex items-center gap-2 border px-4 py-3 rounded-lg hover:bg-slate-100"
          >
            <Download size={18} />
            CSV
          </button>

          {/* EXCEL EXPORT */}
          <button
            onClick={() =>
              exportExcel(followUpExportData, "SmartLead-FollowUps")
            }
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700"
          >
            <FileSpreadsheet size={18} />
            Excel
          </button>

          {/* ADD FOLLOW-UP */}
          <button
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Follow-up
          </button>

        </div>

      </div>

      {/* ERROR */}
      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-5">
          {error}
        </p>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">

        <div className="bg-white border rounded-xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Pending</p>
            <Clock className="text-blue-600" />
          </div>

          <h2 className="text-3xl font-bold mt-4">
            {pendingCount}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Completed</p>
            <CheckCircle className="text-green-600" />
          </div>

          <h2 className="text-3xl font-bold mt-4">
            {completedCount}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Overdue</p>
            <CalendarDays className="text-red-600" />
          </div>

          <h2 className="text-3xl font-bold mt-4">
            {overdueCount}
          </h2>
        </div>

      </div>

      {/* FORM */}
      {showForm && (

        <form
          onSubmit={handleSubmit}
          className="bg-white border rounded-xl p-6 mb-7"
        >

          <div className="flex justify-between items-center mb-6">

            <h2 className="text-xl font-bold">
              {editingId ? "Edit Follow-up" : "Create Follow-up"}
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X />
            </button>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <select
              name="leadId"
              value={form.leadId}
              onChange={handleChange}
              required
              className="border rounded-lg p-3"
            >
              <option value="">Select Lead</option>

              {leads.map((lead) => (
                <option key={lead._id} value={lead._id}>
                  {lead.name}
                </option>
              ))}

            </select>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Follow-up title"
              required
              className="border rounded-lg p-3"
            />

            <input
              type="datetime-local"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              required
              className="border rounded-lg p-3"
            />

            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Follow-up notes"
              className="border rounded-lg p-3 md:col-span-2"
            />

          </div>

          <button
            type="submit"
            disabled={!leads.length}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg mt-6 disabled:opacity-50"
          >
            {editingId ? "Update Follow-up" : "Save Follow-up"}
          </button>

          {!leads.length && (
            <p className="text-sm text-red-500 mt-3">
              Add a lead before creating a follow-up.
            </p>
          )}

        </form>

      )}

      {/* SEARCH AND FILTER */}
      <div className="flex flex-wrap gap-3 mb-6">

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search follow-ups..."
          className="border bg-white rounded-lg p-3 flex-1 min-w-52"
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border bg-white rounded-lg p-3"
        >
          <option value="All">All Tasks</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Overdue">Overdue</option>
        </select>

      </div>

      {/* TABLE */}
      <div className="bg-white border rounded-xl overflow-x-auto">

        <table className="w-full min-w-[750px] text-left">

          <thead className="bg-slate-100">
            <tr>
              <th className="p-4">Task</th>
              <th className="p-4">Lead</th>
              <th className="p-4">Due Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="5" className="text-center p-8">
                  Loading follow-ups...
                </td>
              </tr>
            ) : filteredFollowUps.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center p-8 text-slate-500">
                  No follow-ups found.
                </td>
              </tr>
            ) : (

              filteredFollowUps.map((item) => (

                <tr key={item._id} className="border-t">

                  <td className="p-4">
                    <p className="font-semibold">
                      {item.title}
                    </p>

                    <p className="text-sm text-slate-500">
                      {item.message}
                    </p>
                  </td>

                  <td className="p-4">
                    {item.leadId?.name || "Lead unavailable"}
                  </td>

                  <td className="p-4">
                    {new Date(item.dueDate).toLocaleString()}
                  </td>

                  <td className="p-4">

                    {isOverdue(item) ? (
                      <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                        Overdue
                      </span>
                    ) : (
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          item.status === "Completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    )}

                  </td>

                  <td className="p-4">

                    <div className="flex gap-3">

                      <button
                        onClick={() => toggleStatus(item)}
                        title="Change status"
                        className="text-green-600"
                      >
                        <CheckCircle size={18} />
                      </button>

                      <button
                        onClick={() => editFollowUp(item)}
                        className="text-blue-600"
                        aria-label="Edit follow-up"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => deleteFollowUp(item._id)}
                        className="text-red-600"
                        aria-label="Delete follow-up"
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default FollowUps;
