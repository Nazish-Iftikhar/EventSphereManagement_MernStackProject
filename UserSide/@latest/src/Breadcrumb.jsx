import React from 'react';
import { Link } from 'react-router-dom';

const Breadcrumb = ({ title }) => {
  return (
    <section className="breadcrumb-section set-bg" data-setbg="img/breadcrumb-bg.jpg">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="breadcrumb-text">
              <h2>{title}</h2>
              <div className="breadcrumb-options">
                <Link to="/">Home</Link>
                <span>{title}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Breadcrumb;