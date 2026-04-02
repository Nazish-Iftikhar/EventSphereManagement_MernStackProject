import React, { useState, useEffect } from "react";
import axios from "axios";

function AddSession() {

  const [formData, setFormData] = useState({
    expo: "",
    title: "",
    speaker: "",
    topic: "",
    location: "",
    startTime: "",
    endTime: ""
  });

  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(false);

  // today datetime for disabling previous dates
  const today = new Date().toISOString().slice(0, 16);

  // Expo list fetch
  useEffect(() => {

    const fetchExpos = async () => {
      try {

        const res = await axios.get("http://localhost:3000/api/expo/list");
        setExpos(res.data.data);

      } catch (error) {
        console.log(error);
      }
    };

    fetchExpos();

  }, []);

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

      await axios.post(
        "http://localhost:3000/api/session/add",
        formData
      );

      alert("Session added successfully");

      setFormData({
        expo: "",
        title: "",
        speaker: "",
        topic: "",
        location: "",
        startTime: "",
        endTime: ""
      });

    } catch (error) {
      console.log(error);
      alert("Error adding session");
    }

    setLoading(false);
  };

  return (
    <div className="container mt-4">

      <div className="card">
        <div className="card-body">

          <h3 className="mb-4">Add Session</h3>

          <form onSubmit={handleSubmit}>

            {/* Expo */}
            <div className="form-group mb-3">
              <label>Select Expo</label>
              <select
                name="expo"
                className="form-control"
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

            {/* Title */}
            <div className="form-group mb-3">
              <label>Session Title</label>
              <input
                type="text"
                name="title"
                className="form-control"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Speaker */}
            <div className="form-group mb-3">
              <label>Speaker</label>
              <input
                type="text"
                name="speaker"
                className="form-control"
                value={formData.speaker}
                onChange={handleChange}
              />
            </div>

            {/* Topic */}
            <div className="form-group mb-3">
              <label>Topic</label>
              <input
                type="text"
                name="topic"
                className="form-control"
                value={formData.topic}
                onChange={handleChange}
              />
            </div>

            {/* Location */}
            <div className="form-group mb-3">
              <label>Location</label>
              <input
                type="text"
                name="location"
                className="form-control"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            {/* Start Time */}
            <div className="form-group mb-3">
              <label>Start Time</label>
              <input
                type="datetime-local"
                name="startTime"
                className="form-control"
                value={formData.startTime}
                onChange={handleChange}
                min={today}
              />
            </div>

            {/* End Time */}
            <div className="form-group mb-3">
              <label>End Time</label>
              <input
                type="datetime-local"
                name="endTime"
                className="form-control"
                value={formData.endTime}
                onChange={handleChange}
                min={today}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Saving..." : "Add Session"}
            </button>

          </form>

        </div>
      </div>

    </div>
  );
}

export default AddSession;