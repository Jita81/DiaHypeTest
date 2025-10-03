/**
 * Header component with branding and navigation.
 */

import '../styles/Header.css';

const Header = () => {
  return (
    <header className="header" role="banner">
      <div className="container">
        <div className="header-content">
          <h1 className="logo">
            <span className="logo-icon" aria-hidden="true">🏃‍♂️</span>
            DiaHypeTest
          </h1>
          <p className="tagline">Physical Activity & Diabetes Risk Assessment</p>
        </div>
      </div>
    </header>
  );
};

export default Header;
