// import React, { useState } from 'react';
// import ScheduleItem from './ScheduleItem';

// const ScheduleSection = () => {
//   const [activeDay, setActiveDay] = useState(1);
  
//   const days = [
//     { id: 1, date: "May 04, 2019" },
//     { id: 2, date: "May 05, 2019" },
//     { id: 3, date: "May 06, 2019" },
//     { id: 4, date: "May 07, 2019" },
//     { id: 5, date: "May 08, 2019" }
//   ];

//   const scheduleItems = [
//     { id: 1, image: "img/schedule/schedule-1.jpg", titles: ["Dealing with Difficult People", "Dealing with Easy People", "Dealing with Intermediate People", "Dealing with Expert People", "Dealing with Too Difficult People"] },
//     { id: 2, image: "img/schedule/schedule-2.jpg", titles: ["V7 Digital Photo Printing", "V7 Digital Photo Printing", "V7 Digital Photo Printing", "V7 Digital Photo Printing", "V7 Digital Photo Printing"] },
//     { id: 3, image: "img/schedule/schedule-3.jpg", titles: ["Beyond The Naked Eye", "Beyond The Naked Eye", "Beyond The Naked Eye", "Beyond The Naked Eye", "Beyond The Naked Eye"] },
//     { id: 4, image: "img/schedule/schedule-4.jpg", titles: ["Influencing The Influencer", "Influencing The Influencer", "Influencing The Influencer", "Influencing The Influencer", "Influencing The Influencer"] }
//   ];

//   return (
//     <section className="schedule-section spad">
//       <div className="container">
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="section-title">
//               <h2>Our Schedule</h2>
//               <p>Do not miss anything topic about the event</p>
//             </div>
//           </div>
//         </div>
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="schedule-tab">
//               <ul className="nav nav-tabs" role="tablist">
//                 {days.map(day => (
//                   <li key={day.id} className="nav-item">
//                     <a 
//                       className={`nav-link ${activeDay === day.id ? 'active' : ''}`} 
//                       onClick={() => setActiveDay(day.id)}
//                       href={`#tabs-${day.id}`} 
//                       role="tab"
//                     >
//                       <h5>Day {day.id}</h5>
//                       <p>{day.date}</p>
//                     </a>
//                   </li>
//                 ))}
//               </ul>
//               <div className="tab-content">
//                 {days.map(day => (
//                   <div 
//                     key={day.id}
//                     className={`tab-pane ${activeDay === day.id ? 'active' : ''}`} 
//                     id={`tabs-${day.id}`} 
//                     role="tabpanel"
//                   >
//                     {scheduleItems.map(item => (
//                       <ScheduleItem 
//                         key={item.id}
//                         image={item.image}
//                         title={item.titles[day.id - 1]}
//                       />
//                     ))}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default ScheduleSection;

import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ScheduleSection = () => {
  const [email, setEmail] = useState('');
  const [activeTab, setActiveTab] = useState('tabs-1');

  const handleSubscribe = (e) => {
    e.preventDefault();
    console.log('Subscribed:', email);
    setEmail('');
    alert('Thank you for subscribing!');
  };

  const handleTabChange = (tabId, e) => {
    e.preventDefault();
    setActiveTab(tabId);
  };

  return (
    <>
      {/* Breadcrumb Section Begin */}
      <section className="breadcrumb-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="breadcrumb-text">
                <h2>Event Schedule</h2>
                <div className="bt-option">
                  <Link to="/">Home</Link>
                  <span>Our Schedule</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Breadcrumb Section End */}

      {/* Schedule Table Section Begin */}
      <section className="schedule-table-section spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="schedule-table-tab">
                <ul className="nav nav-tabs" role="tablist">
                  <li className="nav-item">
                    <a 
                      className={`nav-link ${activeTab === 'tabs-1' ? 'active' : ''}`} 
                      onClick={(e) => handleTabChange('tabs-1', e)}
                      href="#tabs-1" 
                      role="tab"
                    >
                      Marketing
                    </a>
                  </li>
                  <li className="nav-item">
                    <a 
                      className={`nav-link ${activeTab === 'tabs-2' ? 'active' : ''}`} 
                      onClick={(e) => handleTabChange('tabs-2', e)}
                      href="#tabs-2" 
                      role="tab"
                    >
                      Business
                    </a>
                  </li>
                  <li className="nav-item">
                    <a 
                      className={`nav-link ${activeTab === 'tabs-3' ? 'active' : ''}`} 
                      onClick={(e) => handleTabChange('tabs-3', e)}
                      href="#tabs-3" 
                      role="tab"
                    >
                      Technology
                    </a>
                  </li>
                  <li className="nav-item">
                    <a 
                      className={`nav-link ${activeTab === 'tabs-4' ? 'active' : ''}`} 
                      onClick={(e) => handleTabChange('tabs-4', e)}
                      href="#tabs-4" 
                      role="tab"
                    >
                      Experience
                    </a>
                  </li>
                  <li className="nav-item">
                    <a 
                      className={`nav-link ${activeTab === 'tabs-5' ? 'active' : ''}`} 
                      onClick={(e) => handleTabChange('tabs-5', e)}
                      href="#tabs-5" 
                      role="tab"
                    >
                      Event
                    </a>
                  </li>
                </ul>

                {/* Tab panes */}
                <div className="tab-content">
                  {/* Tab 1 - Marketing */}
                  <div className={`tab-pane ${activeTab === 'tabs-1' ? 'active' : ''}`} id="tabs-1" role="tabpanel">
                    <div className="schedule-table-content">
                      <table>
                        <thead>
                          <tr>
                            <th></th>
                            <th>
                              <strong>Day 1</strong>
                              <span>May 09, 2019</span>
                            </th>
                            <th>
                              <strong>Day 2</strong>
                              <span>May 11, 2019</span>
                            </th>
                            <th>
                              <strong>Day 3</strong>
                              <span>May 12, 2019</span>
                            </th>
                            <th>
                              <strong>Day 4</strong>
                              <span>May 14, 2019</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="event-time">10:00</td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">11:00</td>
                            <td className="hover-bg">
                              <h5>Talking To Life</h5>
                              <p><span>By</span> John Smith</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Delia Mullins</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Introduce Technology</h5>
                              <p><span>By</span> Bryan Clark</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Marketing Design</h5>
                              <p><span>By</span> Ida Manning</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">13:30</td>
                            <td className="hover-bg">
                              <h5>Meet Up Marketing</h5>
                              <p><span>By</span> Mc Cage</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Conect People</h5>
                              <p><span>By</span> James Colon</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Maximize CEO</h5>
                              <p><span>By</span> Elmer Dunn</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Martha Fuller</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">18:00</td>
                            <td className="hover-bg">
                              <h5>Technology Future</h5>
                              <p><span>By</span> Thomas Munoz</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Mattie Hanson</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Camping</h5>
                              <p><span>By</span> Rachel Arnold</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Leonard Daniels</p>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Tab 2 - Business */}
                  <div className={`tab-pane ${activeTab === 'tabs-2' ? 'active' : ''}`} id="tabs-2" role="tabpanel">
                    <div className="schedule-table-content">
                      <table>
                        <thead>
                          <tr>
                            <th></th>
                            <th>
                              <strong>Day 1</strong>
                              <span>May 09, 2019</span>
                            </th>
                            <th>
                              <strong>Day 2</strong>
                              <span>May 11, 2019</span>
                            </th>
                            <th>
                              <strong>Day 3</strong>
                              <span>May 12, 2019</span>
                            </th>
                            <th>
                              <strong>Day 4</strong>
                              <span>May 14, 2019</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="event-time">15:00</td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">16:00</td>
                            <td className="hover-bg">
                              <h5>Talking To Life</h5>
                              <p><span>By</span> John Smith</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Delia Mullins</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Introduce Technology</h5>
                              <p><span>By</span> Bryan Clark</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Marketing Design</h5>
                              <p><span>By</span> Ida Manning</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">17:30</td>
                            <td className="hover-bg">
                              <h5>Meet Up Marketing</h5>
                              <p><span>By</span> Mc Cage</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Conect People</h5>
                              <p><span>By</span> James Colon</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Maximize CEO</h5>
                              <p><span>By</span> Elmer Dunn</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Martha Fuller</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">18:00</td>
                            <td className="hover-bg">
                              <h5>Technology Future</h5>
                              <p><span>By</span> Thomas Munoz</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Mattie Hanson</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Camping</h5>
                              <p><span>By</span> Rachel Arnold</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Leonard Daniels</p>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Tab 3 - Technology */}
                  <div className={`tab-pane ${activeTab === 'tabs-3' ? 'active' : ''}`} id="tabs-3" role="tabpanel">
                    <div className="schedule-table-content">
                      <table>
                        <thead>
                          <tr>
                            <th></th>
                            <th>
                              <strong>Day 1</strong>
                              <span>May 09, 2019</span>
                            </th>
                            <th>
                              <strong>Day 2</strong>
                              <span>May 11, 2019</span>
                            </th>
                            <th>
                              <strong>Day 3</strong>
                              <span>May 12, 2019</span>
                            </th>
                            <th>
                              <strong>Day 4</strong>
                              <span>May 14, 2019</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="event-time">16:00</td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">17:00</td>
                            <td className="hover-bg">
                              <h5>Talking To Life</h5>
                              <p><span>By</span> John Smith</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Delia Mullins</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Introduce Technology</h5>
                              <p><span>By</span> Bryan Clark</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Marketing Design</h5>
                              <p><span>By</span> Ida Manning</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">18:30</td>
                            <td className="hover-bg">
                              <h5>Meet Up Marketing</h5>
                              <p><span>By</span> Mc Cage</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Conect People</h5>
                              <p><span>By</span> James Colon</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Maximize CEO</h5>
                              <p><span>By</span> Elmer Dunn</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Martha Fuller</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">19:00</td>
                            <td className="hover-bg">
                              <h5>Technology Future</h5>
                              <p><span>By</span> Thomas Munoz</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Mattie Hanson</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Camping</h5>
                              <p><span>By</span> Rachel Arnold</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Leonard Daniels</p>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Tab 4 - Experience */}
                  <div className={`tab-pane ${activeTab === 'tabs-4' ? 'active' : ''}`} id="tabs-4" role="tabpanel">
                    <div className="schedule-table-content">
                      <table>
                        <thead>
                          <tr>
                            <th></th>
                            <th>
                              <strong>Day 1</strong>
                              <span>May 09, 2019</span>
                            </th>
                            <th>
                              <strong>Day 2</strong>
                              <span>May 11, 2019</span>
                            </th>
                            <th>
                              <strong>Day 3</strong>
                              <span>May 12, 2019</span>
                            </th>
                            <th>
                              <strong>Day 4</strong>
                              <span>May 14, 2019</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="event-time">09:00</td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">10:00</td>
                            <td className="hover-bg">
                              <h5>Talking To Life</h5>
                              <p><span>By</span> John Smith</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Delia Mullins</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Introduce Technology</h5>
                              <p><span>By</span> Bryan Clark</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Marketing Design</h5>
                              <p><span>By</span> Ida Manning</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">13:30</td>
                            <td className="hover-bg">
                              <h5>Meet Up Marketing</h5>
                              <p><span>By</span> Mc Cage</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Conect People</h5>
                              <p><span>By</span> James Colon</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Maximize CEO</h5>
                              <p><span>By</span> Elmer Dunn</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Martha Fuller</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">14:00</td>
                            <td className="hover-bg">
                              <h5>Technology Future</h5>
                              <p><span>By</span> Thomas Munoz</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Mattie Hanson</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Camping</h5>
                              <p><span>By</span> Rachel Arnold</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Leonard Daniels</p>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Tab 5 - Event */}
                  <div className={`tab-pane ${activeTab === 'tabs-5' ? 'active' : ''}`} id="tabs-5" role="tabpanel">
                    <div className="schedule-table-content">
                      <table>
                        <thead>
                          <tr>
                            <th></th>
                            <th>
                              <strong>Day 1</strong>
                              <span>May 09, 2019</span>
                            </th>
                            <th>
                              <strong>Day 2</strong>
                              <span>May 11, 2019</span>
                            </th>
                            <th>
                              <strong>Day 3</strong>
                              <span>May 12, 2019</span>
                            </th>
                            <th>
                              <strong>Day 4</strong>
                              <span>May 14, 2019</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="event-time">20:00</td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                            <td className="break hover-bg">
                              <h5>Coffee Break</h5>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">22:00</td>
                            <td className="hover-bg">
                              <h5>Talking To Life</h5>
                              <p><span>By</span> John Smith</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Delia Mullins</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Introduce Technology</h5>
                              <p><span>By</span> Bryan Clark</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Marketing Design</h5>
                              <p><span>By</span> Ida Manning</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">23:30</td>
                            <td className="hover-bg">
                              <h5>Meet Up Marketing</h5>
                              <p><span>By</span> Mc Cage</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Conect People</h5>
                              <p><span>By</span> James Colon</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Maximize CEO</h5>
                              <p><span>By</span> Elmer Dunn</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Martha Fuller</p>
                            </td>
                          </tr>
                          <tr>
                            <td className="event-time">24:00</td>
                            <td className="hover-bg">
                              <h5>Technology Future</h5>
                              <p><span>By</span> Thomas Munoz</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Reinventing Experiences</h5>
                              <p><span>By</span> Mattie Hanson</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Camping</h5>
                              <p><span>By</span> Rachel Arnold</p>
                            </td>
                            <td className="hover-bg">
                              <h5>Social Website</h5>
                              <p><span>By</span> Leonard Daniels</p>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Schedule Table Section End */}

      {/* Newsletter Section Begin */}
      <section className="newslatter-section about-newslatter">
        <div className="container">
          <div 
            className="newslatter-inner set-bg" 
            style={{ backgroundImage: 'url(/img/newslatter-bg.jpg)' }}
          >
            <div className="ni-text">
              <h3>Subscribe Newsletter</h3>
              <p>Subscribe to our newsletter and don't miss anything</p>
            </div>
            <form onSubmit={handleSubscribe} className="ni-form">
              <input 
                type="email" 
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit">Subscribe</button>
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
                <h2>Location</h2>
                <p>Get directions to our event center</p>
              </div>
              <div className="cs-text">
                <div className="ct-address">
                  <span>Address:</span>
                  <p>01 Pascale Springs Apt. 339, NY City <br />United State</p>
                </div>
                <ul>
                  <li>
                    <span>Phone:</span>
                    (+12)-345-67-8910
                  </li>
                  <li>
                    <span>Email:</span>
                    info.colorlib@gmail.com
                  </li>
                </ul>
                <div className="ct-links">
                  <span>Website:</span>
                  <p>https://conference.colorlib.com</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="cs-map">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d52901.38789495531!2d-118.19465514866786!3d34.03523211493029!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2cf71ad83ff9f%3A0x518b28657f4543b7!2sEast%20Los%20Angeles%2C%20CA%2C%20USA!5e0!3m2!1sen!2sbd!4v1579763856144!5m2!1sen!2sbd"
                  height="400"
                  style={{ border: 0 }}
                  allowFullScreen
                  title="Google Maps"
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

export default ScheduleSection;