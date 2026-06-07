import React from 'react';

export default function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeMap = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return <div className={`animate-spin rounded-full border-b-2 border-brand-600 ${sizeMap[size]} ${className}`} />;
}
