import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const AboutSection = () => {
  const [email, setEmail] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleSubscribe = (e) => {
    e.preventDefault();
    console.log('Subscribed:', email);
    setEmail('');
    alert('Thank you for subscribing!');
  };

  const members = Array.from({ length: 10 }, (_, i) => i + 1);

  // Testimonial data
  const testimonials = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Event Attendee',
      image: '/img/testimonial/testimonial-1.jpg',
      text: 'An absolutely incredible event! The organization was flawless, the speakers were world-class, and the networking opportunities were invaluable. I left feeling inspired and motivated.'
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Corporate Partner',
      image: '/img/testimonial/testimonial-2.jpg',
      text: 'This event exceeded all our expectations. The professionalism, attention to detail, and quality of attendees made it a worthwhile investment for our company. We will definitely be back next year!'
    },
    {
      id: 3,
      name: 'Emily Rodriguez',
      role: 'First-time Attendee',
      image: '/img/testimonial/testimonial-3.jpg',
      text: 'As a first-time attendee, I was blown away by the experience. The workshops were incredibly informative, and I made connections that will benefit my career for years to come.'
    },
    {
      id: 4,
      name: 'David Thompson',
      role: 'Industry Expert',
      image: '/img/testimonial/testimonial-4.jpg',
      text: 'I have attended many events over the years, but this one stands out as truly exceptional. The attention to detail, the quality of content, and the overall atmosphere were perfect.'
    }
  ];

  // Auto-slide functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % Math.ceil(testimonials.length / 2));
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % Math.ceil(testimonials.length / 2));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + Math.ceil(testimonials.length / 2)) % Math.ceil(testimonials.length / 2));
  };

  // Group testimonials in pairs for carousel
  const groupedTestimonials = [];
  for (let i = 0; i < testimonials.length; i += 2) {
    groupedTestimonials.push(testimonials.slice(i, i + 2));
  }

  // Hero section inline styles - White background with subtle shadow
  const heroSectionStyle = {
    background: '#ffffff',
    padding: '100px 0 60px 0',
    position: 'relative',
    borderBottom: '1px solid #f0f0f0'
  };

  const heroContentStyle = {
    position: 'relative',
    zIndex: 2
  };

  const heroBadgeStyle = {
    display: 'inline-block',
    background: '#fef5f5',
    color: '#f44949',
    padding: '6px 18px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '20px'
  };

  const heroTitleStyle = {
    fontSize: '48px',
    fontWeight: '800',
    color: '#1e1e1e',
    marginBottom: '20px',
    lineHeight: '1.2'
  };

  const heroHighlightStyle = {
    color: '#f44949',
    position: 'relative',
    display: 'inline-block'
  };

  const heroDescriptionStyle = {
    fontSize: '16px',
    color: '#6a6a6a',
    marginBottom: '30px',
    lineHeight: '1.6',
    maxWidth: '550px'
  };

  const heroButtonStyle = {
    display: 'inline-block',
    background: '#f44949',
    color: '#fff',
    padding: '12px 30px',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    marginRight: '15px',
    border: 'none',
    cursor: 'pointer'
  };

  const heroButtonOutlineStyle = {
    display: 'inline-block',
    background: 'transparent',
    color: '#f44949',
    padding: '12px 30px',
    borderRadius: '5px',
    textDecoration: 'none',
    fontWeight: '600',
    border: '2px solid #f44949',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  };

  const statCardStyle = {
    background: '#f8f9fa',
    borderRadius: '10px',
    padding: '25px',
    textAlign: 'center',
    transition: 'transform 0.3s ease',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
  };

  // Hover handlers
  const handleButtonHover = (e, isOutline = false) => {
    if (isOutline) {
      if (e.type === 'mouseenter') {
        e.target.style.background = '#f44949';
        e.target.style.color = '#fff';
      } else {
        e.target.style.background = 'transparent';
        e.target.style.color = '#f44949';
      }
    } else {
      if (e.type === 'mouseenter') {
        e.target.style.background = '#ff6b6b';
      } else {
        e.target.style.background = '#f44949';
      }
    }
  };

  return (
    <>
      {/* Professional Hero Section Begin - White Background */}
      <section style={heroSectionStyle}>
        <div className="container" style={heroContentStyle}>
          <div className="row align-items-center">
            <div className="col-lg-7">
              <div>
                <span style={heroBadgeStyle}>About EventMaster</span>
                <h1 style={heroTitleStyle}>
                  Creating Unforgettable{' '}
                  <span style={heroHighlightStyle}>Experiences</span>
                  <br />
                  Since 2015
                </h1>
                <p style={heroDescriptionStyle}>
                  We are passionate creators of exceptional events that inspire, educate, 
                  and connect communities across the globe. With over 500 successful events 
                  and thousands of satisfied attendees, we've mastered the art of event excellence.
                </p>
                <div>
                  {/* Updated: Link to expos page for tickets */}
                  <Link 
                    to="/expos" 
                    style={heroButtonStyle}
                    onMouseEnter={(e) => handleButtonHover(e, false)}
                    onMouseLeave={(e) => handleButtonHover(e, false)}
                  >
                    Get Your Ticket
                  </Link>
                  {/* Updated: Link to contact section */}
                  <Link 
                    to="/contact" 
                    style={heroButtonOutlineStyle}
                    onMouseEnter={(e) => handleButtonHover(e, true)}
                    onMouseLeave={(e) => handleButtonHover(e, true)}
                  >
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="row">
                <div className="col-12 mb-4">
                  <div style={statCardStyle}>
                    <h3 style={{ fontSize: '42px', fontWeight: '800', color: '#f44949', marginBottom: '5px' }}>500+</h3>
                    <p style={{ color: '#6a6a6a', marginBottom: '0', fontWeight: '500' }}>Events Organized</p>
                  </div>
                </div>
                <div className="col-6">
                  <div style={statCardStyle}>
                    <h3 style={{ fontSize: '36px', fontWeight: '800', color: '#f44949', marginBottom: '5px' }}>50k+</h3>
                    <p style={{ color: '#6a6a6a', marginBottom: '0', fontWeight: '500' }}>Happy Attendees</p>
                  </div>
                </div>
                <div className="col-6">
                  <div style={statCardStyle}>
                    <h3 style={{ fontSize: '36px', fontWeight: '800', color: '#f44949', marginBottom: '5px' }}>25+</h3>
                    <p style={{ color: '#6a6a6a', marginBottom: '0', fontWeight: '500' }}>Industry Awards</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Professional Hero Section End */}

      {/* Breadcrumb Section Begin */}
      <section className="breadcrumb-section" style={{ paddingTop: '0' }}>
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="breadcrumb-text" style={{ background: '#f8f9fa', padding: '15px 25px', borderRadius: '8px' }}>
                <div className="bt-option">
                  <Link to="/">Home</Link>
                  <span>About</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Breadcrumb Section End */}

      {/* About Section Begin */}
      <section className="about-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Who We Are</h2>
                <p className="f-para">We are passionate creators of unforgettable experiences, bringing people together through exceptional events that inspire, educate, and connect communities across the globe.</p>
                <p>At EventMaster, we believe that every event has the power to transform lives and create lasting memories. With years of experience in the event management industry, we've perfected the art of curating experiences that leave a lasting impression. Our team of dedicated professionals works tirelessly to ensure that every detail is executed to perfection, from concept development to post-event follow-up. Whether it's a corporate conference, a music festival, or a private celebration, we bring the same level of passion, creativity, and commitment to every project we undertake.</p>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-6">
              <div className="about-pic">
                <img src="/img/about-us.jpg" alt="About EventMaster" />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="about-text">
                <h3>EventMaster Conference 2024</h3>
                <p>Join us for the most anticipated event of the year, where industry leaders, innovators, and visionaries come together to shape the future of the event management industry. This conference is designed to provide you with the tools, insights, and connections you need to take your skills to the next level. From interactive workshops to inspiring keynote sessions, every moment is crafted to deliver maximum value to our attendees. Don't miss this opportunity to be part of something truly special.</p>
                <ul>
                  <li><span className="icon_check" /> Expert-led Workshops & Masterclasses</li>
                  <li><span className="icon_check" /> Networking with Industry Leaders</li>
                  <li><span className="icon_check" /> Cutting-edge Industry Insights</li>
                  <li><span className="icon_check" /> Interactive Panel Discussions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* About Section End */}

      {/* Team Member Section Begin */}
      <section className="team-member-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Meet Our Speakers</h2>
                <p>Inspiring industry experts sharing their knowledge and experience</p>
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
              <span>Keynote Presenter</span>
            </div>
          </div>
        ))}
      </section>
      {/* Team Member Section End */}

      {/* Story Section Begin */}
      <section className="story-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>Our Journey</h2>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-6">
              <div className="story-left">
                <div className="story-item">
                  <h2>2015</h2>
                  <div className="si-text">
                    <h4>The Beginning of a Vision</h4>
                    <p>EventMaster was founded with a simple mission: to create meaningful connections through exceptional events. Starting with small corporate gatherings, we quickly earned a reputation for excellence and attention to detail.</p>
                  </div>
                </div>
                <div className="story-item">
                  <h2>2018</h2>
                  <div className="si-text">
                    <h4>Expanding Our Horizons</h4>
                    <p>We launched our first large-scale conference, bringing together over 500 industry professionals. This marked a turning point, establishing EventMaster as a premier event management company in the region.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="story-right">
                <div className="story-item">
                  <h2>2021</h2>
                  <div className="si-text">
                    <h4>Embracing Digital Innovation</h4>
                    <p>When the world went virtual, we adapted quickly, creating immersive hybrid event experiences that blended physical and digital elements seamlessly, reaching audiences globally.</p>
                  </div>
                </div>
                <div className="story-item">
                  <h2>2024</h2>
                  <div className="si-text">
                    <h4>Setting New Standards</h4>
                    <p>Today, we're proud to be industry leaders, having produced over 500 successful events across multiple continents. Our commitment to innovation and excellence continues to drive us forward.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Story Section End */}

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

      {/* Testimonial Section Begin */}
      <section className="testimonial-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title">
                <h2>What Our Attendees Say</h2>
                <p>Real experiences from people who joined our events</p>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="testimonial-carousel" style={{ position: 'relative' }}>
                {/* Carousel navigation buttons */}
                <button 
                  onClick={prevSlide}
                  style={{
                    position: 'absolute',
                    left: '-20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: '#f44949',
                    color: '#fff',
                    border: 'none',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    zIndex: 10,
                    fontSize: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i className="fa fa-chevron-left"></i>
                </button>
                
                <button 
                  onClick={nextSlide}
                  style={{
                    position: 'absolute',
                    right: '-20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: '#f44949',
                    color: '#fff',
                    border: 'none',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    zIndex: 10,
                    fontSize: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i className="fa fa-chevron-right"></i>
                </button>

                {/* Carousel slides */}
                <div style={{ overflow: 'hidden' }}>
                  <div 
                    style={{
                      display: 'flex',
                      transition: 'transform 0.5s ease',
                      transform: `translateX(-${currentSlide * 100}%)`
                    }}
                  >
                    {groupedTestimonials.map((group, groupIndex) => (
                      <div 
                        key={groupIndex}
                        style={{
                          flex: '0 0 100%',
                          display: 'flex',
                          flexWrap: 'wrap'
                        }}
                      >
                        {group.map((testimonial) => (
                          <div key={testimonial.id} className="col-lg-6" style={{ marginBottom: '30px' }}>
                            <div className="testimonial-item" style={{
                              background: '#fff',
                              padding: '40px 30px',
                              borderRadius: '10px',
                              boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
                              margin: '0 15px',
                              height: '100%'
                            }}>
                              <div className="ti-author" style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginBottom: '20px',
                                position: 'relative'
                              }}>
                                <div className="quote-pic" style={{
                                  position: 'absolute',
                                  top: '-20px',
                                  right: '0',
                                  opacity: '0.1'
                                }}>
                                  <img src="/img/quote.png" alt="Quote" style={{ width: '60px' }} />
                                </div>
                                <div className="ta-pic" style={{
                                  width: '70px',
                                  height: '70px',
                                  borderRadius: '50%',
                                  overflow: 'hidden',
                                  marginRight: '20px'
                                }}>
                                  <img 
                                    src={testimonial.image} 
                                    alt={testimonial.name}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover'
                                    }}
                                  />
                                </div>
                                <div className="ta-text">
                                  <h5 style={{
                                    fontSize: '20px',
                                    fontWeight: '700',
                                    color: '#1e1e1e',
                                    marginBottom: '5px'
                                  }}>{testimonial.name}</h5>
                                  <span style={{
                                    fontSize: '14px',
                                    color: '#f44949'
                                  }}>{testimonial.role}</span>
                                </div>
                              </div>
                              <p style={{
                                fontSize: '16px',
                                color: '#6a6a6a',
                                lineHeight: '1.7',
                                fontStyle: 'italic',
                                marginBottom: '0'
                              }}>“{testimonial.text}”</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Carousel indicators */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  marginTop: '30px',
                  gap: '10px'
                }}>
                  {groupedTestimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        border: 'none',
                        background: currentSlide === index ? '#f44949' : '#ddd',
                        cursor: 'pointer',
                        transition: 'background 0.3s ease'
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Testimonial Section End */}

      {/* Newsletter Section Begin */}
      <section className="newslatter-section about-newslatter">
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

export default AboutSection;