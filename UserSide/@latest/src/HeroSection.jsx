

import React from 'react';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  return (
    <section 
      className="hero-section" 
      style={{ 
        backgroundImage: 'url(/img/hero.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center center'
      }}
    >
      <div className="container">
        <div className="row">
          <div className="col-lg-7">
            <div className="hero-text">
              <span>5 to 9 may 2019, mardavall hotel, New York</span>
              <h2>Change Your Mind<br /> To Become Sucess</h2>
              <Link to="/ticket" className="primary-btn">Buy Ticket</Link>
            </div>
          </div>

          <div className="col-lg-5">
            <img src="/img/hero-right.png" alt="Hero" />
          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;