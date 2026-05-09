import React from 'react';

import '../../css/button.css'; 

interface ButtonProps {
  label: string;
  type?: 'primary' | 'danger' | 'success' | 'warning';
  nativeType?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  label, 
  type = 'primary', 
  nativeType,
  onClick, 
  className = '', 
  disabled = false 
}) => {
  return (
    <button 
      type={nativeType}
      className={`custom-btn btn-${type} ${className}`} 
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
};

export default Button;