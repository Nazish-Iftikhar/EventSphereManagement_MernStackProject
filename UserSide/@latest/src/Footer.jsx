// import React from 'react';
// import { Link } from 'react-router-dom';

// const Footer = () => {
//   const partners = [1, 2, 3, 4, 5, 6];

//   return (
//     <footer className="footer-section">
//       <div className="container">
//         <div className="partner-logo owl-carousel">
//           {partners.map((partner) => (
//             <a key={partner} href="#" className="pl-table">
//               <div className="pl-tablecell">
//                 <img src={`img/partner-logo/logo-${partner}.png`} alt={`Partner ${partner}`} />
//               </div>
//             </a>
//           ))}
//         </div>
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="footer-text">
//               <div className="ft-logo">
//                 <Link to="/" className="footer-logo">
//                   <img src="img/footer-logo.png" alt="Footer Logo" />
//                 </Link>
//               </div>
//               <ul>
//                 <li><Link to="/">Home</Link></li>
//                 <li><Link to="/speakers">Speakers</Link></li>
//                 <li><Link to="/schedule">Schedule</Link></li>
//                 <li><Link to="/blog">Blog</Link></li>
//                 <li><Link to="/contact">Contact</Link></li>
//               </ul>
//               <div className="copyright-text">
//                 <p>
//                   Copyright &copy;{new Date().getFullYear()} All rights reserved | This template is made with <i className="fa fa-heart" aria-hidden="true"></i> by <a href="https://colorlib.com" target="_blank" rel="noopener noreferrer">Colorlib</a>
//                 </p>
//               </div>
//               <div className="ft-social">
//                 <a href="#"><i className="fa fa-facebook" /></a>
//                 <a href="#"><i className="fa fa-twitter" /></a>
//                 <a href="#"><i className="fa fa-linkedin" /></a>
//                 <a href="#"><i className="fa fa-instagram" /></a>
//                 <a href="#"><i className="fa fa-youtube-play" /></a>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;


// import React from 'react';
// import { Link } from 'react-router-dom';

// const Footer = () => {
//   const partners = [1, 2, 3, 4, 5, 6];

//   return (
//     <footer className="footer-section">
//       <div className="container">
//         <div className="partner-logo owl-carousel">
//           {partners.map((partner) => (
//             <a key={partner} href="#" className="pl-table">
//               <div className="pl-tablecell">
//                 <img src={`/img/partner-logo/logo-${partner}.png`} alt={`Partner ${partner}`} />
//               </div>
//             </a>
//           ))}
//         </div>
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="footer-text">
//               <div className="ft-logo">
//                 <Link to="/" className="footer-logo">
//                   <img src="/img/footer-logo.png" alt="Footer Logo" />
//                 </Link>
//               </div>
//               <ul>
//                 <li><Link to="/">Home</Link></li>
//                 <li><Link to="/speakers">Speakers</Link></li>
//                 <li><Link to="/schedule">Schedule</Link></li>
//                 <li><Link to="/blog">Blog</Link></li>
//                 <li><Link to="/contact">Contact</Link></li>
//               </ul>
//               <div className="copyright-text">
//                 <p>
//                   Copyright &copy;{new Date().getFullYear()} All rights reserved | This template is made with <i className="fa fa-heart" aria-hidden="true"></i> by <a href="https://colorlib.com" target="_blank" rel="noopener noreferrer">Colorlib</a>
//                 </p>
//               </div>
//               <div className="ft-social">
//                 <a href="#"><i className="fa fa-facebook" /></a>
//                 <a href="#"><i className="fa fa-twitter" /></a>
//                 <a href="#"><i className="fa fa-linkedin" /></a>
//                 <a href="#"><i className="fa fa-instagram" /></a>
//                 <a href="#"><i className="fa fa-youtube-play" /></a>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;



import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  // Get current year for copyright
  const currentYear = new Date().getFullYear();

  // Partner logos data
  const partnerLogos = [
    { id: 1, image: '/img/partner-logo/logo-1.png', alt: 'Partner Logo 1' },
    { id: 2, image: '/img/partner-logo/logo-2.png', alt: 'Partner Logo 2' },
    { id: 3, image: '/img/partner-logo/logo-3.png', alt: 'Partner Logo 3' },
    { id: 4, image: '/img/partner-logo/logo-4.png', alt: 'Partner Logo 4' },
    { id: 5, image: '/img/partner-logo/logo-5.png', alt: 'Partner Logo 5' },
    { id: 6, image: '/img/partner-logo/logo-6.png', alt: 'Partner Logo 6' }
  ];

  // Footer navigation items
  const navItems = [
    { id: 1, name: 'Home', path: '/' },
    { id: 2, name: 'Speakers', path: '/speakers' },
    { id: 3, name: 'Schedule', path: '/schedule' },
    { id: 4, name: 'Blog', path: '/blog' },
    { id: 5, name: 'Contact', path: '/contact' }
  ];

  // Social media links
  const socialLinks = [
    { id: 1, icon: 'fa-facebook', url: 'https://facebook.com' },
    { id: 2, icon: 'fa-twitter', url: 'https://twitter.com' },
    { id: 3, icon: 'fa-linkedin', url: 'https://linkedin.com' },
    { id: 4, icon: 'fa-instagram', url: 'https://instagram.com' },
    { id: 5, icon: 'fa-youtube-play', url: 'https://youtube.com' }
  ];

  // Handle image error
  const handleImageError = (e) => {
    console.log('Image failed to load:', e.target.src);
    e.target.style.opacity = '0.5';
    // Optionally set a fallback background color
    e.target.parentElement.style.backgroundColor = '#2f3039';
  };

  return (
    <footer className="footer-section">
      <div className="container">
        {/* Partner Logo Carousel */}
        <div className="partner-logo owl-carousel">
          {partnerLogos.map(logo => (
            <a key={logo.id} href="#" className="pl-table">
              <div className="pl-tablecell">
                <img 
                  src={logo.image} 
                  alt={logo.alt}
                  onError={handleImageError}
                />
              </div>
            </a>
          ))}
        </div>

        {/* Footer Main Content */}
        <div className="row">
          <div className="col-lg-12">
            <div className="footer-text">
              {/* Footer Logo */}
              <div className="ft-logo">
                <Link to="/" className="footer-logo">
                  <img 
                    src="/img/footer-logo.png" 
                    alt="Footer Logo"
                    onError={handleImageError}
                  />
                </Link>
              </div>

              {/* Footer Navigation */}
              <ul>
                {navItems.map(item => (
                  <li key={item.id}>
                    <Link to={item.path}>{item.name}</Link>
                  </li>
                ))}
              </ul>

              {/* Copyright Text */}
              <div className="copyright-text">
                <p>
                  Copyright &copy;{currentYear} All rights reserved | This template is made with <i className="fa fa-heart" aria-hidden="true"></i> by <a href="https://colorlib.com" target="_blank" rel="noopener noreferrer">Colorlib</a>
                </p>
              </div>

              {/* Social Media Links */}
              <div className="ft-social">
                {socialLinks.map(social => (
                  <a 
                    key={social.id} 
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className={`fa ${social.icon}`}></i>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;