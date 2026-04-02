import React, { useState } from "react";
import axios from "axios";

function AddExpo() {
  // Initialize form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    theme: "",
    location: "",
    startDate: "",
    endDate: ""
  });

  const [image, setImage] = useState(null);

  // Get today's date in yyyy-mm-dd format
  const today = new Date().toISOString().split("T")[0];

  // Handle text input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle image selection
  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  // Handle form submission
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
      await axios.post(
        "http://localhost:3000/api/expo/add",
        data,
        {
          headers: { "Content-Type": "multipart/form-data" }
        }
      );

      alert("Expo Added Successfully");

      // Reset form fields
      setFormData({
        title: "",
        description: "",
        theme: "",
        location: "",
        startDate: "",
        endDate: ""
      });
      setImage(null);

    } catch (error) {
      console.log(error);
      alert("Error adding expo");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center">
      <div className="col-md-6">
        <div className="card shadow p-4">
          <h2 className="text-center mb-4">Add Expo Event</h2>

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
                min={today} // Only today or future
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
                min={today} // Only today or future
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

            <button className="btn btn-primary w-100">
              Add Expo
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddExpo;