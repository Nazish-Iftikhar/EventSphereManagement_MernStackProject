// import React from 'react';
// import TeamMember from './TeamMember';

// const TeamSection = () => {
//   const members = Array.from({ length: 10 }, (_, i) => ({
//     id: i + 1,
//     image: `img/team-member/member-${i + 1}.jpg`
//   }));

//   return (
//     <section className="team-member-section">
//       <div className="container">
//         <div className="row">
//           <div className="col-lg-12">
//             <div className="section-title">
//               <h2>Who's speaking</h2>
//               <p>These are our communicators, you can see each person information</p>
//             </div>
//           </div>
//         </div>
//       </div>
//       {members.map(member => (
//         <TeamMember key={member.id} image={member.image} />
//       ))}
//     </section>
//   );
// };

// export default TeamSection;


import React from 'react';
import TeamMember from './TeamMember';

const TeamSection = () => {
  const members = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    image: `/img/team-member/member-${i + 1}.jpg`
  }));

  return (
    <section className="team-member-section">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="section-title">
              <h2>Who's speaking</h2>
              <p>These are our communicators, you can see each person information</p>
            </div>
          </div>
        </div>
      </div>
      
      {members.map(member => (
        <TeamMember 
          key={member.id} 
          image={member.image} 
        />
      ))}
    </section>
  );
};

export default TeamSection;