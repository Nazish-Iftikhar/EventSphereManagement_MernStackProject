import React from 'react';

const ScheduleItem = ({ image, title, speaker = "John Smith", email = "john@Colorlib.com", time = "08:00 am - 10:00 AM", location = "59 Breanne Canyon Suite, USA" }) => {
  return (
    <div className="st-content">
      <div className="container">
        <div className="row">
          <div className="col-lg-3">
            <div className="sc-pic">
              <img src={image} alt="Schedule" />
            </div>
          </div>
          <div className="col-lg-5">
            <div className="sc-text">
              <h4>{title}</h4>
              <ul>
                <li><i className="fa fa-user" /> {speaker}</li>
                <li><i className="fa fa-envelope" /> {email}</li>
              </ul>
            </div>
          </div>
          <div className="col-lg-4">
            <ul className="sc-widget">
              <li><i className="fa fa-clock-o" /> {time}</li>
              <li><i className="fa fa-map-marker" /> {location}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleItem;