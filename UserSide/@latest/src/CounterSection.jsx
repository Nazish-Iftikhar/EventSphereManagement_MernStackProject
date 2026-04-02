

import React, { useState, useEffect } from 'react';

const CounterSection = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 40,
    hours: 18,
    minutes: 46,
    seconds: 32
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const sectionStyle = {
    padding: '80px 0',
    background: 'linear-gradient(to right, #f44949, #ff6b6b)',
    color: '#fff'
  };

  const counterTextStyle = {
    paddingRight: '50px'
  };

  const counterTextSpanStyle = {
    fontSize: '18px',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    display: 'block',
    marginBottom: '15px'
  };

  const counterTextH3Style = {
    fontSize: '36px',
    fontWeight: '700',
    lineHeight: '1.3'
  };

  const cdTimerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap'
  };

  const cdItemStyle = {
    textAlign: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    padding: '20px',
    minWidth: '120px',
    margin: '10px',
    flex: '1'
  };

  const cdItemSpanStyle = {
    fontSize: '48px',
    fontWeight: '700',
    display: 'block',
    lineHeight: '1',
    marginBottom: '10px'
  };

  const cdItemPStyle = {
    fontSize: '14px',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '0'
  };

  return (
    <section className="counter-section" style={sectionStyle}>
      <div className="container">
        <div className="row">
          <div className="col-lg-4">
            <div className="counter-text" style={counterTextStyle}>
              <span style={counterTextSpanStyle}>Conference Date</span>
              <h3 style={counterTextH3Style}>Count Every Second <br />Until the Event</h3>
            </div>
          </div>
          <div className="col-lg-8">
            <div className="cd-timer" id="countdown" style={cdTimerStyle}>
              <div className="cd-item" style={cdItemStyle}>
                <span style={cdItemSpanStyle}>{timeLeft.days}</span>
                <p style={cdItemPStyle}>Days</p>
              </div>
              <div className="cd-item" style={cdItemStyle}>
                <span style={cdItemSpanStyle}>{timeLeft.hours}</span>
                <p style={cdItemPStyle}>Hours</p>
              </div>
              <div className="cd-item" style={cdItemStyle}>
                <span style={cdItemSpanStyle}>{timeLeft.minutes}</span>
                <p style={cdItemPStyle}>Minutes</p>
              </div>
              <div className="cd-item" style={cdItemStyle}>
                <span style={cdItemSpanStyle}>{timeLeft.seconds}</span>
                <p style={cdItemPStyle}>Seconds</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CounterSection;