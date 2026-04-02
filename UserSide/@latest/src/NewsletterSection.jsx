// import React, { useState } from 'react';

// const NewsletterSection = () => {
//   const [email, setEmail] = useState('');

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     // Handle newsletter subscription
//     console.log('Subscribed:', email);
//     setEmail('');
//     alert('Thank you for subscribing!');
//   };

//   return (
//     <section className="newslatter-section">
//       <div className="container">
//         <div className="newslatter-inner set-bg" data-setbg="img/newslatter-bg.jpg">
//           <div className="ni-text">
//             <h3>Subscribe Newsletter</h3>
//             <p>Subscribe to our newsletter and don't miss anything</p>
//           </div>
//           <form onSubmit={handleSubmit} className="ni-form">
//             <input 
//               type="email" 
//               placeholder="Your email" 
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//             <button type="submit">Subscribe</button>
//           </form>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default NewsletterSection;


import React, { useState } from 'react';

const NewsletterSection = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle newsletter subscription
    console.log('Subscribed:', email);
    setEmail('');
    alert('Thank you for subscribing!');
  };

  return (
    <section className="newslatter-section">
      <div className="container">
        <div 
          className="newslatter-inner set-bg" 
          style={{ backgroundImage: 'url(/img/newslatter-bg.jpg)' }}
        >
          <div className="ni-text">
            <h3>Subscribe Newsletter</h3>
            <p>Subscribe to our newsletter and don't miss anything</p>
          </div>
          <form onSubmit={handleSubmit} className="ni-form">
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
  );
};

export default NewsletterSection;