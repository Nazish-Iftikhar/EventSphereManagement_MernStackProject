import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

function EditBooth() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    expo: "",
    boothNumber: "",
    size: "",
    location: "",
    status: "available",
  });

  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch expos
  useEffect(() => {

    const fetchExpos = async () => {

      try {

        const token = localStorage.getItem("adminToken");

        const res = await axios.get(
          "http://localhost:3000/api/expo/list",
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        setExpos(res.data.data);

      } catch (error) {
        console.log(error);
      }

    };

    fetchExpos();

  }, []);

  // Fetch booth data from list API
  useEffect(() => {

    const fetchBooth = async () => {

      try {

        const token = localStorage.getItem("adminToken");

        const res = await axios.get(
          "http://localhost:3000/api/booth/list",
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const booth = res.data.data.find((b) => b._id === id);

        if (booth) {

          setFormData({
            expo: booth.expo?._id || booth.expo,
            boothNumber: booth.boothNumber,
            size: booth.size,
            location: booth.location,
            status: booth.status
          });

        }

      } catch (error) {
        console.log(error);
      }

    };

    fetchBooth();

  }, [id]);

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();
    setLoading(true);

    try {

      const token = localStorage.getItem("adminToken");

      await axios.put(
        `http://localhost:3000/api/booth/update/${id}`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      window.alert("Booth updated successfully");

      navigate("/booth-list");

    } catch (error) {
      console.log(error);
    }

    setLoading(false);

  };

  return (

    <div className="card p-4">

      <h3 className="mb-4">Edit Booth</h3>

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

        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Updating..." : "Update Booth"}
        </button>

      </form>

    </div>

  );
}

export default EditBooth;