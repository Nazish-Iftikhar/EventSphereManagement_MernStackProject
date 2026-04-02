import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 40,
    hours: 18,
    minutes: 46,
    seconds: 32
  });

  const [email, setEmail] = useState('');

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

  const handleSubscribe = (e) => {
    e.preventDefault();
    console.log('Subscribed:', email);
    setEmail('');
    alert('Thank you for subscribing!');
  };

  const members = Array.from({ length: 10 }, (_, i) => i + 1);

  // Inline styles for counter section to ensure visibility
  const counterSectionStyle = {
    background: 'linear-gradient(to right, #f44949, #ff6b6b)',
    padding: '80px 0',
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
    <>
   {/* Hero Section Begin */}
<section 
  className="hero-section set-bg" 
  style={{ backgroundImage: 'url(/img/hero.jpg)' }}
>
  <div className="container">
    <div className="row">
      <div className="col-lg-7">
        <div className="hero-text">
          <span>15 to 17 December 2024, Grand Convention Center, Karachi</span>
          <h2>Create Memories<br />That Last Forever</h2>
          <Link to="/expos" className="primary-btn">Book Your Seat</Link>
        </div>
      </div>
      <div className="col-lg-5">
        <img src="/img/hero-right.png" alt="Event Management" />
      </div>
    </div>
  </div>
</section>
{/* Hero Section End */}

      {/* Counter Section Begin - FIXED WITH INLINE STYLES */}
      <section className="counter-section" style={counterSectionStyle}>
        <div className="container">
          <div className="row">
            <div className="col-lg-4">
              <div className="counter-text" style={counterTextStyle}>
                <span style={counterTextSpanStyle}>Event Countdown</span>
                <h3 style={counterTextH3Style}>Don't Miss Out<br />On The Biggest Event</h3>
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
      {/* Counter Section End */}

      {/* Home About Section Begin */}
      <section className="home-about-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="ha-pic">
                <img src="/img/h-about.jpg" alt="About Event" />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="ha-text">
                <h2>About The Event</h2>
                <p>Join us for an unforgettable experience where industry leaders, innovators, and enthusiasts come together to celebrate, learn, and grow. Our event brings together the brightest minds in the industry to share insights, network, and create lasting connections. Whether you're a seasoned professional or just starting your journey, this event is designed to inspire and empower you to achieve your goals.</p>
                <ul>
                  <li><span className="icon_check" /> Expert Speakers & Industry Leaders</li>
                  <li><span className="icon_check" /> Networking Opportunities</li>
                  <li><span className="icon_check" /> Interactive Workshops & Sessions</li>
                  <li><span className="icon_check" /> Exclusive Giveaways & Prizes</li>
                </ul>
                <Link to="/about" className="ha-btn">Learn More</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Home About Section End */}

      {/* Team Member Section Begin */}
      <section className="team-member-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Meet Our Speakers</h2>
                <p>Inspiring minds sharing their expertise and experience</p>
              </div>
            </div>
          </div>
        </div>
        
        {members.map((member) => (
          <div 
            key={member} 
            className="member-item set-bg" 
            style={{ backgroundImage: `url(/img/team-member/member-${member}.jpg)` }}
          >
            <div className="mi-social">
              <div className="mi-social-inner bg-gradient2">
                <a href="#"><i className="fa fa-facebook" /></a>
                <a href="#"><i className="fa fa-instagram" /></a>
                <a href="#"><i className="fa fa-twitter" /></a>
                <a href="#"><i className="fa fa-linkedin" /></a>
              </div>
            </div>
            <div className="mi-text">
              <h5>Event Speaker</h5>
              <span>Keynote Speaker</span>
            </div>
          </div>
        ))}
      </section>
      {/* Team Member Section End */}

      {/* Schedule Section Begin */}
      <section className="schedule-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Event Schedule</h2>
                <p>Plan your day with our carefully curated sessions</p>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="schedule-tab">
                <ul className="nav nav-tabs" role="tablist">
                  {[1, 2, 3, 4, 5].map(day => (
                    <li key={day} className="nav-item">
                      <a 
                        className={`nav-link ${day === 1 ? 'active' : ''}`} 
                        data-toggle="tab" 
                        href={`#tabs-${day}`} 
                        role="tab"
                      >
                        <h5>Day {day}</h5>
                        <p>December {14 + day}, 2024</p>
                      </a>
                    </li>
                  ))}
                </ul>
                
                <div className="tab-content">
                  {/* Tab 1 - Opening Day */}
                  <div className="tab-pane active" id="tabs-1" role="tabpanel">
                    {[1, 2, 3, 4].map(item => (
                      <div key={item} className="st-content">
                        <div className="container">
                          <div className="row">
                            <div className="col-lg-3">
                              <div className="sc-pic">
                                <img src={`/img/schedule/schedule-${item}.jpg`} alt="Schedule" />
                              </div>
                            </div>
                            <div className="col-lg-5">
                              <div className="sc-text">
                                <h4>
                                  {item === 1 ? 'Opening Ceremony & Welcome Address' : 
                                   item === 2 ? 'Future of Event Management' :
                                   item === 3 ? 'Networking & Meet & Greet' :
                                   'Keynote: Innovation in Events'}
                                </h4>
                                <ul>
                                  <li><i className="fa fa-user" /> Sarah Johnson</li>
                                  <li><i className="fa fa-envelope" /> sarah@eventmaster.com</li>
                                </ul>
                              </div>
                            </div>
                            <div className="col-lg-4">
                              <ul className="sc-widget">
                                <li><i className="fa fa-clock-o" /> {item === 1 ? '09:00 am - 10:30 AM' : item === 2 ? '11:00 am - 12:30 PM' : item === 3 ? '01:30 pm - 03:00 PM' : '03:30 pm - 05:00 PM'}</li>
                                <li><i className="fa fa-map-marker" /> Grand Convention Center, Hall A, Karachi</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tab 2 - Day 2 */}
                  <div className="tab-pane" id="tabs-2" role="tabpanel">
                    {[1, 2, 3, 4].map(item => (
                      <div key={item} className="st-content">
                        <div className="container">
                          <div className="row">
                            <div className="col-lg-3">
                              <div className="sc-pic">
                                <img src={`/img/schedule/schedule-${item}.jpg`} alt="Schedule" />
                              </div>
                            </div>
                            <div className="col-lg-5">
                              <div className="sc-text">
                                <h4>
                                  {item === 1 ? 'Digital Marketing Strategies' : 
                                   item === 2 ? 'Event Planning & Execution' :
                                   item === 3 ? 'Sponsorship & Partnerships' :
                                   'Panel Discussion: Industry Trends'}
                                </h4>
                                <ul>
                                  <li><i className="fa fa-user" /> Michael Chen</li>
                                  <li><i className="fa fa-envelope" /> michael@eventspro.com</li>
                                </ul>
                              </div>
                            </div>
                            <div className="col-lg-4">
                              <ul className="sc-widget">
                                <li><i className="fa fa-clock-o" /> {item === 1 ? '09:00 am - 11:00 AM' : item === 2 ? '11:30 am - 01:00 PM' : item === 3 ? '02:00 pm - 03:30 PM' : '04:00 pm - 05:30 PM'}</li>
                                <li><i className="fa fa-map-marker" /> Grand Convention Center, Hall B, Karachi</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tab 3 - Day 3 */}
                  <div className="tab-pane" id="tabs-3" role="tabpanel">
                    {[1, 2, 3, 4].map(item => (
                      <div key={item} className="st-content">
                        <div className="container">
                          <div className="row">
                            <div className="col-lg-3">
                              <div className="sc-pic">
                                <img src={`/img/schedule/schedule-${item}.jpg`} alt="Schedule" />
                              </div>
                            </div>
                            <div className="col-lg-5">
                              <div className="sc-text">
                                <h4>
                                  {item === 1 ? 'Technology in Event Management' : 
                                   item === 2 ? 'Social Media & Event Promotion' :
                                   item === 3 ? 'Budgeting & Financial Planning' :
                                   'Workshop: Event Photography'}
                                </h4>
                                <ul>
                                  <li><i className="fa fa-user" /> Emma Rodriguez</li>
                                  <li><i className="fa fa-envelope" /> emma@techvents.com</li>
                                </ul>
                              </div>
                            </div>
                            <div className="col-lg-4">
                              <ul className="sc-widget">
                                <li><i className="fa fa-clock-o" /> {item === 1 ? '09:30 am - 11:30 AM' : item === 2 ? '12:00 pm - 01:30 PM' : item === 3 ? '02:30 pm - 04:00 PM' : '04:30 pm - 06:00 PM'}</li>
                                <li><i className="fa fa-map-marker" /> Grand Convention Center, Hall C, Karachi</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tab 4 - Day 4 */}
                  <div className="tab-pane" id="tabs-4" role="tabpanel">
                    {[1, 2, 3, 4].map(item => (
                      <div key={item} className="st-content">
                        <div className="container">
                          <div className="row">
                            <div className="col-lg-3">
                              <div className="sc-pic">
                                <img src={`/img/schedule/schedule-${item}.jpg`} alt="Schedule" />
                              </div>
                            </div>
                            <div className="col-lg-5">
                              <div className="sc-text">
                                <h4>
                                  {item === 1 ? 'Customer Experience & Engagement' : 
                                   item === 2 ? 'Sustainable Event Planning' :
                                   item === 3 ? 'Risk Management & Safety' :
                                   'Case Studies: Successful Events'}
                                </h4>
                                <ul>
                                  <li><i className="fa fa-user" /> David Kim</li>
                                  <li><i className="fa fa-envelope" /> david@eventexpert.com</li>
                                </ul>
                              </div>
                            </div>
                            <div className="col-lg-4">
                              <ul className="sc-widget">
                                <li><i className="fa fa-clock-o" /> {item === 1 ? '10:00 am - 12:00 PM' : item === 2 ? '12:30 pm - 02:00 PM' : item === 3 ? '02:30 pm - 04:00 PM' : '04:30 pm - 06:00 PM'}</li>
                                <li><i className="fa fa-map-marker" /> Grand Convention Center, Hall D, Karachi</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tab 5 - Closing Day */}
                  <div className="tab-pane" id="tabs-5" role="tabpanel">
                    {[1, 2, 3, 4].map(item => (
                      <div key={item} className="st-content">
                        <div className="container">
                          <div className="row">
                            <div className="col-lg-3">
                              <div className="sc-pic">
                                <img src={`/img/schedule/schedule-${item}.jpg`} alt="Schedule" />
                              </div>
                            </div>
                            <div className="col-lg-5">
                              <div className="sc-text">
                                <h4>
                                  {item === 1 ? 'Awards Ceremony' : 
                                   item === 2 ? 'Future of Events: 2025 & Beyond' :
                                   item === 3 ? 'Closing Keynote' :
                                   'Farewell & Networking Reception'}
                                </h4>
                                <ul>
                                  <li><i className="fa fa-user" /> Dr. Lisa Thompson</li>
                                  <li><i className="fa fa-envelope" /> lisa@eventvision.com</li>
                                </ul>
                              </div>
                            </div>
                            <div className="col-lg-4">
                              <ul className="sc-widget">
                                <li><i className="fa fa-clock-o" /> {item === 1 ? '10:00 am - 12:00 PM' : item === 2 ? '12:30 pm - 02:00 PM' : item === 3 ? '02:30 pm - 04:00 PM' : '04:30 pm - 07:00 PM'}</li>
                                <li><i className="fa fa-map-marker" /> Grand Convention Center, Grand Hall, Karachi</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Schedule Section End */}

     
           {/* Pricing Section Begin */}
           <section 
             className="pricing-section set-bg spad" 
             style={{ backgroundImage: 'url(/img/pricing-bg.jpg)' }}
           >
             <div className="container">
               <div className="row">
                 <div className="col-lg-12">
                   <div className="section-title">
                     <h2>Ticket Plans</h2>
                     <p>Choose the perfect pass for your event experience</p>
                   </div>
                 </div>
               </div>
               <div className="row">
                 <div className="col-lg-4">
                   <div className="price-item">
                     <h4>Standard Pass</h4>
                     <div className="pi-price">
                       <h2><span>$</span>149</h2>
                     </div>
                     <ul>
                       <li>Full Day Conference Access</li>
                       <li>Coffee-break & Refreshments</li>
                       <li>Lunch & Networking Session</li>
                       <li>Keynote Presentations</li>
                       <li>Event Materials & Swag Bag</li>
                     </ul>
                     <Link to="/expos" className="price-btn">
                       Get Ticket <span className="arrow_right" />
                     </Link>
                   </div>
                 </div>
                 <div className="col-lg-4">
                   <div className="price-item top-rated">
                     <div className="tr-tag">
                       <i className="fa fa-star" />
                     </div>
                     <h4>VIP Pass</h4>
                     <div className="pi-price">
                       <h2><span>$</span>299</h2>
                     </div>
                     <ul>
                       <li>Full Event Access (All Days)</li>
                       <li>Priority Seating & VIP Lounge</li>
                       <li>Premium Catering & Drinks</li>
                       <li>Exclusive Meet & Greet with Speakers</li>
                       <li>After Party Access</li>
                       <li>Premium Swag Bag & Gifts</li>
                       <li>Certificate of Attendance</li>
                     </ul>
                     <Link to="/expos" className="price-btn">
                       Get Ticket <span className="arrow_right" />
                     </Link>
                   </div>
                 </div>
                 <div className="col-lg-4">
                   <div className="price-item">
                     <h4>Group Pass</h4>
                     <div className="pi-price">
                       <h2><span>$</span>99</h2>
                     </div>
                     <ul>
                       <li>Per Person (Min. 5 People)</li>
                       <li>Full Event Access</li>
                       <li>Coffee-break & Lunch</li>
                       <li>Group Seating Arrangement</li>
                       <li>Networking Opportunities</li>
                     </ul>
                     <Link to="/expos" className="price-btn">
                       Get Ticket <span className="arrow_right" />
                     </Link>
                   </div>
                 </div>
               </div>
             </div>
           </section>
           {/* Pricing Section End */}
           
      {/* Latest Blog Section Begin */}
      <section className="latest-blog spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Event Updates</h2>
                <p>Stay informed with the latest news and announcements</p>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-6">
              <div 
                className="latest-item set-bg large-item" 
                style={{ backgroundImage: 'url(/img/blog/latest-b/latest-1.jpg)' }}
              >
                <div className="li-tag">Announcement</div>
                <div className="li-text">
                  <h4><Link to="/blog-details">Early Bird Tickets Now Available - Save 30% on Your Pass!</Link></h4>
                  <span><i className="fa fa-clock-o" /> 15th November, 2024</span>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div 
                className="latest-item set-bg" 
                style={{ backgroundImage: 'url(/img/blog/latest-b/latest-2.jpg)' }}
              >
                <div className="li-tag">Speakers</div>
                <div className="li-text">
                  <h5><Link to="/blog-details">Meet Our Keynote Speaker: Sarah Johnson - Industry Leader with 20+ Years Experience</Link></h5>
                  <span><i className="fa fa-clock-o" /> 10th November, 2024</span>
                </div>
              </div>
              <div 
                className="latest-item set-bg" 
                style={{ backgroundImage: 'url(/img/blog/latest-b/latest-3.jpg)' }}
              >
                <div className="li-tag">Workshops</div>
                <div className="li-text">
                  <h5><Link to="/blog-details">Interactive Workshops Announced - Limited Seats Available!</Link></h5>
                  <span><i className="fa fa-clock-o" /> 5th November, 2024</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Latest Blog Section End */}

      {/* Newsletter Section Begin */}
      <section className="newslatter-section">
        <div className="container">
          <div 
            className="newslatter-inner set-bg" 
            style={{ backgroundImage: 'url(/img/newslatter-bg.jpg)' }}
          >
            <div className="ni-text">
              <h3>Stay Updated</h3>
              <p>Subscribe to get event updates, speaker announcements, and exclusive offers</p>
            </div>
            <form onSubmit={handleSubscribe} className="ni-form">
              <input 
                type="email" 
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit">Subscribe Now</button>
            </form>
          </div>
        </div>
      </section>
      {/* Newsletter Section End */}

      {/* Contact Section Begin */}
      <section className="contact-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="section-title">
                <h2>Event Venue</h2>
                <p>Find your way to the biggest event of the year</p>
              </div>
              <div className="cs-text">
                <div className="ct-address">
                  <span>Address:</span>
                  <p>Grand Convention Center, Main Khayaban-e-Jami<br />Block 5, Clifton, Karachi, Pakistan</p>
                </div>
                <ul>
                  <li>
                    <span>Phone:</span>
                    +92-21-111-123-456
                  </li>
                  <li>
                    <span>Email:</span>
                    info@eventmaster.pk
                  </li>
                </ul>
                <div className="ct-links">
                  <span>Website:</span>
                  <p>www.eventmaster.pk</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="cs-map">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3619.886152034284!2d67.02969531500556!3d24.860416284045917!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3eb33e6b1566c46f%3A0x5b6e8f6d8b5e8f6d!2sClifton%2C%20Karachi%2C%20Pakistan!5e0!3m2!1sen!2s!4v1699999999999!5m2!1sen!2s"
                  height="400"
                  style={{ border: 0 }}
                  allowFullScreen
                  title="Event Location Map"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Contact Section End */}
    </>
  );
};

export default HomePage;