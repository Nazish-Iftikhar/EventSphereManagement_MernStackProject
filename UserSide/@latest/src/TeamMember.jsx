// import React from 'react';

// const TeamMember = ({ image, name = "Emma Sandoval", role = "Speaker" }) => {
//   return (
//     <div className="member-item set-bg" data-setbg={image}>
//       <div className="mi-social">
//         <div className="mi-social-inner bg-gradient">
//           <a href="#"><i className="fa fa-facebook" /></a>
//           <a href="#"><i className="fa fa-instagram" /></a>
//           <a href="#"><i className="fa fa-twitter" /></a>
//           <a href="#"><i className="fa fa-linkedin" /></a>
//         </div>
//       </div>
//       <div className="mi-text">
//         <h5>{name}</h5>
//         <span>{role}</span>
//       </div>
//     </div>
//   );
// };

// export default TeamMember;


import React from 'react';

const TeamMember = ({ image, name = "Emma Sandoval", role = "Speaker" }) => {
  return (
    <div 
      className="member-item set-bg" 
      style={{ backgroundImage: `url(${image})` }}
    >
      <div className="mi-social">
        <div className="mi-social-inner bg-gradient">
          <a href="#"><i className="fa fa-facebook" /></a>
          <a href="#"><i className="fa fa-instagram" /></a>
          <a href="#"><i className="fa fa-twitter" /></a>
          <a href="#"><i className="fa fa-linkedin" /></a>
        </div>
      </div>
      <div className="mi-text">
        <h5>{name}</h5>
        <span>{role}</span>
      </div>
    </div>
  );
};

export default TeamMember;