import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

function EditExpo() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    theme: "",
    location: "",
    startDate: "",
    endDate: ""
  });

  const [image, setImage] = useState(null);
  const [selectedImagePreview, setSelectedImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split("T")[0];

  // Fetch single expo data
  const fetchExpo = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/expo/list");
      const expos = res.data.data;
  
      // Filter for selected ID
      const expo = expos.find(e => e._id === id);
  
      if (expo) {
        setFormData({
          title: expo.title || "",
          description: expo.description || "",
          theme: expo.theme || "",
          location: expo.location || "",
          startDate: expo.startDate ? expo.startDate.split("T")[0] : "",
          endDate: expo.endDate ? expo.endDate.split("T")[0] : ""
        });
  
        if (expo.floorPlanImage) {
          setSelectedImagePreview(
            `http://localhost:3000/uploads/${expo.floorPlanImage}`
          );
        }
      } else {
        alert("Expo not found");
      }
  
    } catch (error) {
      console.error("Error fetching expo:", error);
      alert("Failed to fetch expo details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchExpo();
  }, [id]);

  if (loading) {
    return <div className="text-center mt-4">Loading expo details...</div>;
  }

  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle image change
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);

    if (file) {
      setSelectedImagePreview(URL.createObjectURL(file));
    }
  };

  // Submit update
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("theme", formData.theme);
    data.append("location", formData.location);
    data.append("startDate", formData.startDate);
    data.append("endDate", formData.endDate);

    if (image) {
      data.append("floorPlanImage", image);
    }

    try {
      await axios.put(
        `http://localhost:3000/api/expo/update/${id}`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" }
        }
      );

      alert("Expo Updated Successfully");
      navigate("/expo-list");

    } catch (error) {
      console.error("Error updating expo:", error);
      alert("Error updating expo");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center">
      <div className="col-md-6">
        <div className="card shadow p-4">
          <h2 className="text-center mb-4">Edit Expo Event</h2>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label>Title</label>
              <input
                type="text"
                name="title"
                className="form-control"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label>Description</label>
              <textarea
                name="description"
                className="form-control"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label>Theme</label>
              <input
                type="text"
                name="theme"
                className="form-control"
                value={formData.theme}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label>Location</label>
              <input
                type="text"
                name="location"
                className="form-control"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                className="form-control"
                value={formData.startDate}
                onChange={handleChange}
                min={today}
              />
            </div>

            <div className="mb-3">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                className="form-control"
                value={formData.endDate}
                onChange={handleChange}
                min={today}
              />
            </div>

            <div className="mb-3">
              <label>Floor Plan Image</label>
              <input
                type="file"
                className="form-control"
                onChange={handleImageChange}
              />
            </div>

            {selectedImagePreview && (
              <div className="mb-3 text-center">
                <label>Preview:</label>
                <img
                  src={selectedImagePreview}
                  alt="Floor Plan Preview"
                  style={{ maxWidth: "100%", borderRadius: "6px", marginTop: "10px" }}
                />
              </div>
            )}

            <button className="btn btn-warning w-100">Update Expo</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditExpo;