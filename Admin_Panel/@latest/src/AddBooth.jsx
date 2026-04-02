import React, { useState, useEffect } from "react";
import axios from "axios";

function AddBooth() {
  const [formData, setFormData] = useState({
    expo: "",
    boothNumber: "",
    size: "",
    location: "",
    status: "available",
  });

  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch expos for dropdown
  useEffect(() => {
    const fetchExpos = async () => {
      try {
        const token = localStorage.getItem("adminToken");
        const res = await axios.get("http://localhost:3000/api/expo/list", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setExpos(res.data.data);
      } catch (error) {
        console.log("Error fetching expos:", error);
      }
    };

    fetchExpos();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("adminToken");
      await axios.post(
        "http://localhost:3000/api/booth/add",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 🔹 Show browser alert for success
      window.alert("Booth added successfully!");

      // 🔹 Clear form after submission
      setFormData({
        expo: "",
        boothNumber: "",
        size: "",
        location: "",
        status: "available",
      });

    } catch (error) {
      setMessage(error.response?.data?.message || "Error adding booth");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-4">
      <h3 className="mb-4">Add Booth</h3>
      {message && <p className="text-danger">{message}</p>}
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label>Expo</label>
          <select
            className="form-control"
            name="expo"
            value={formData.expo}
            onChange={handleChange}
            required
          >
            <option value="">Select Expo</option>
            {expos.map((expo) => (
              <option key={expo._id} value={expo._id}>
                {expo.title}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group mb-3">
          <label>Booth Number</label>
          <input
            type="text"
            className="form-control"
            name="boothNumber"
            value={formData.boothNumber}
            onChange={handleChange}
            placeholder="Enter booth number"
            required
          />
        </div>

        <div className="form-group mb-3">
          <label>Size</label>
          <input
            type="text"
            className="form-control"
            name="size"
            value={formData.size}
            onChange={handleChange}
            placeholder="e.g., 10x10"
          />
        </div>

        <div className="form-group mb-3">
          <label>Location</label>
          <input
            type="text"
            className="form-control"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Booth location"
          />
        </div>

        <div className="form-group mb-3">
          <label>Status</label>
          <select
            className="form-control"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="occupied">Occupied</option>
          </select>
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Booth"}
        </button>
      </form>
    </div>
  );
}

export default AddBooth;