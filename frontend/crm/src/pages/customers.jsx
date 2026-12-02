
import { useEffect, useState } from "react";
import API from "../services/api";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Users,
  Download,
  FileSpreadsheet
} from "lucide-react";

import {
  exportCSV,
  exportExcel
} from "../utils/exportdata";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    company: "",
    address: "",
    status: "Active"
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH CUSTOMERS
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const { data } = await API.get("/customers");

      setCustomers(data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // HANDLE INPUTS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD OR UPDATE CUSTOMER
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        await API.put(`/customers/${editingId}`, form);
      } else {
        await API.post("/customers", form);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchCustomers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save customer"
      );
    }
  };

  // EDIT CUSTOMER
  const editCustomer = (customer) => {
    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      address: customer.address || "",
      status: customer.status || "Active"
    });

    setEditingId(customer._id);
    setShowForm(true);
  };

  // DELETE CUSTOMER
  const deleteCustomer = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      await API.delete(`/customers/${id}`);
      await fetchCustomers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete customer"
      );
    }
  };

  // SEARCH CUSTOMERS
  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.email} ${customer.company}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // PREPARE EXPORT DATA
  const customerExportData = filteredCustomers.map((customer) => ({
    Name: customer.name || "",
    Email: customer.email || "",
    Phone: customer.phone || "",
    Company: customer.company || "",
    Address: customer.address || "",
    Status: customer.status || "",
    Created: customer.createdAt
      ? new Date(customer.createdAt).toLocaleDateString()
      : ""
  }));

  return (
    <div>
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Customers
          </h1>

          <p className="text-slate-500 mt-2">
            Manage and organize your customers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportCSV(customerExportData, "SmartLead-Customers")}
            className="flex items-center gap-2 border px-4 py-3 rounded-lg hover:bg-slate-100"
          >
            <Download size={18} />
            CSV
          </button>

          <button
            onClick={() => exportExcel(customerExportData, "SmartLead-Customers")}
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
            Add Customer
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-5">
          {error}
        </p>
      )}

      {/* CUSTOMER COUNT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
        <div className="bg-white border rounded-xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Total Customers</p>
            <Users className="text-blue-600" />
          </div>

          <h2 className="text-3xl font-bold mt-4">
            {customers.length}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <p className="text-slate-500">Active Customers</p>

          <h2 className="text-3xl font-bold mt-4">
            {customers.filter((c) => c.status === "Active").length}
          </h2>
        </div>
      </div>

      {/* SEARCH */}
      <div className="relative mb-6">
        <Search
          className="absolute left-4 top-3.5 text-slate-400"
          size={20}
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers..."
          className="w-full md:w-96 border bg-white rounded-lg py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border rounded-xl p-6 mb-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">
              {editingId ? "Edit Customer" : "Add New Customer"}
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {["name", "email", "phone", "company", "address"].map(
              (field) => (
                <input
                  key={field}
                  name={field}
                  value={form[field]}
                  onChange={handleChange}
                  required={field === "name"}
                  type={field === "email" ? "email" : "text"}
                  placeholder={field.toUpperCase()}
                  className="border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              )
            )}

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="border rounded-lg p-3"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg mt-6 hover:bg-blue-700"
          >
            {editingId ? "Update Customer" : "Save Customer"}
          </button>
        </form>
      )}

      {/* CUSTOMER TABLE */}
      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full min-w-[750px] text-left">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4">Customer</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Company</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center p-8">
                  Loading customers...
                </td>
              </tr>
            ) : filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center text-slate-500 p-10">
                  No customers found. Add your first customer.
                </td>
              </tr>
            ) : (
              filteredCustomers.map((customer) => (
                <tr key={customer._id} className="border-t">
                  <td className="p-4 font-semibold">
                    {customer.name}
                  </td>

                  <td className="p-4">
                    {customer.email || "-"}
                  </td>

                  <td className="p-4">
                    {customer.phone || "-"}
                  </td>

                  <td className="p-4">
                    {customer.company || "-"}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        customer.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  <td className="p-4">
                    <div className="flex gap-3">
                      <button
                        onClick={() => editCustomer(customer)}
                        className="text-blue-600"
                        aria-label="Edit customer"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => deleteCustomer(customer._id)}
                        className="text-red-600"
                        aria-label="Delete customer"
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

export default Customers;
