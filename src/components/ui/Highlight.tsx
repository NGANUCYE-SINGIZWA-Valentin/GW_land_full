import React from 'react';

export const Highlight: React.FC<{ text?: string; query?: string }> = ({ text = '', query = '' }) => {
  if (!text) return null;
  if (!query || !query.trim()) return <>{text}</>;
  const safeText = String(text);
  const index = safeText.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return <>{safeText}</>;
  return (
    <>
      {safeText.slice(0, index)}
      <mark className="rounded bg-[#fff0df] px-0.5 text-[#b35b08]">
        {safeText.slice(index, index + query.length)}
      </mark>
      {safeText.slice(index + query.length)}
    </>
  );
};
