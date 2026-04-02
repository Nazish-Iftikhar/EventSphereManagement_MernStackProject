// import React from 'react';
// import { Link } from 'react-router-dom';

// const PricingSection = () => {
//   return (
//     <section className="pricing-section set-bg spad" data-setbg="img/pricing-bg.jpg">
//       <div className="container">
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="section-title">
//               <h2>Ticket Pricing</h2>
//               <p>Get your event ticket plan</p>
//             </div>
//           </div>
//         </div>
//         <div className="row justify-content-center">
//           <div className="col-lg-4 col-md-8">
//             <div className="price-item">
//               <h4>1 Day Pass</h4>
//               <div className="pi-price">
//                 <h2><span>$</span>129</h2>
//               </div>
//               <ul>
//                 <li>One Day Conference Ticket</li>
//                 <li>Coffee-break</li>
//                 <li>Lunch and Networking</li>
//                 <li>Keynote talk</li>
//                 <li>Talk to the Editors Session</li>
//               </ul>
//               <Link to="/ticket" className="price-btn">Get Ticket <span className="arrow_right" /></Link>
//             </div>
//           </div>
//           <div className="col-lg-4 col-md-8">
//             <div className="price-item top-rated">
//               <div className="tr-tag">
//                 <i className="fa fa-star" />
//               </div>
//               <h4>Full Pass</h4>
//               <div className="pi-price">
//                 <h2><span>$</span>199</h2>
//               </div>
//               <ul>
//                 <li>One Day Conference Ticket</li>
//                 <li>Coffee-break</li>
//                 <li>Lunch and Networking</li>
//                 <li>Keynote talk</li>
//                 <li>Talk to the Editors Session</li>
//                 <li>Lunch and Networking</li>
//                 <li>Keynote talk</li>
//               </ul>
//               <Link to="/ticket" className="price-btn">Get Ticket <span className="arrow_right" /></Link>
//             </div>
//           </div>
//           <div className="col-lg-4 col-md-8">
//             <div className="price-item">
//               <h4>Group Pass</h4>
//               <div className="pi-price">
//                 <h2><span>$</span>79</h2>
//               </div>
//               <ul>
//                 <li>One Day Conference Ticket</li>
//                 <li>Coffee-break</li>
//                 <li>Lunch and Networking</li>
//                 <li>Keynote talk</li>
//                 <li>Talk to the Editors Session</li>
//               </ul>
//               <Link to="/ticket" className="price-btn">Get Ticket <span className="arrow_right" /></Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default PricingSection;


import React from 'react';
import { Link } from 'react-router-dom';

const PricingSection = () => {
  // Background image style
  const sectionStyle = {
    backgroundImage: `url(/img/pricing-bg.jpg)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed' // Optional: creates parallax effect
  };

  return (
    <section 
      className="pricing-section set-bg spad" 
      style={sectionStyle}
    >
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="section-title">
              <h2>Ticket Pricing</h2>
              <p>Get your event ticket plan</p>
            </div>
          </div>
        </div>
        <div className="row justify-content-center">
          <div className="col-lg-4 col-md-8">
            <div className="price-item">
              <h4>1 Day Pass</h4>
              <div className="pi-price">
                <h2><span>$</span>129</h2>
              </div>
              <ul>
                <li>One Day Conference Ticket</li>
                <li>Coffee-break</li>
                <li>Lunch and Networking</li>
                <li>Keynote talk</li>
                <li>Talk to the Editors Session</li>
              </ul>
              <Link to="/ticket" className="price-btn">Get Ticket <span className="arrow_right" /></Link>
            </div>
          </div>
          <div className="col-lg-4 col-md-8">
            <div className="price-item top-rated">
              <div className="tr-tag">
                <i className="fa fa-star" />
              </div>
              <h4>Full Pass</h4>
              <div className="pi-price">
                <h2><span>$</span>199</h2>
              </div>
              <ul>
                <li>One Day Conference Ticket</li>
                <li>Coffee-break</li>
                <li>Lunch and Networking</li>
                <li>Keynote talk</li>
                <li>Talk to the Editors Session</li>
                <li>Lunch and Networking</li>
                <li>Keynote talk</li>
              </ul>
              <Link to="/ticket" className="price-btn">Get Ticket <span className="arrow_right" /></Link>
            </div>
          </div>
          <div className="col-lg-4 col-md-8">
            <div className="price-item">
              <h4>Group Pass</h4>
              <div className="pi-price">
                <h2><span>$</span>79</h2>
              </div>
              <ul>
                <li>One Day Conference Ticket</li>
                <li>Coffee-break</li>
                <li>Lunch and Networking</li>
                <li>Keynote talk</li>
                <li>Talk to the Editors Session</li>
              </ul>
              <Link to="/ticket" className="price-btn">Get Ticket <span className="arrow_right" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;