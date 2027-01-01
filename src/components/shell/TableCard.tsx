import React from 'react';

export interface TableCardProps {
  toolbar: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export default function TableCard({ toolbar, children, footer }: TableCardProps) {
  return (
    <div className="bg-[#222222] border border-[#333333] rounded-[12px] overflow-hidden">
      {toolbar}
      <div className="overflow-x-auto">{children}</div>
      {footer && <div className="border-t border-[#333333] bg-[#222222] px-4 py-3">{footer}</div>}
    </div>
  );
}
