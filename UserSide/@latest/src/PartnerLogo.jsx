import React from 'react';

const PartnerLogo = ({ image, alt }) => {
  return (
    <a href="#" className="pl-table">
      <div className="pl-tablecell">
        <img src={image} alt={alt} />
      </div>
    </a>
  );
};

export default PartnerLogo;