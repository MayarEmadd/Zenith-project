import React from 'react';
import './Logo.css';

const Logo = () => {
  return (
    <div className="logo-container">
      <div className="logo-icon">
        <div className="logo-layer layer-1"></div>
        <div className="logo-layer layer-2"></div>
        <div className="logo-layer layer-3"></div>
      </div>
      <div className="logo-text">Zenith</div>
    </div>
  );
};

export default Logo;
