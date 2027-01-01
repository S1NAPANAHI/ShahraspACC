import commonConstants from './commonConstants';

export interface CommonPageShellProps {
  children: React.ReactNode;
}

export default function CommonPageShell({ children }: CommonPageShellProps) {
  return (
    <div className="min-h-screen" dir="rtl" lang="fa" style={commonConstants.pageTextStyle}>
      <div className="max-w-7xl mx-auto w-full p-6">{children}</div>
    </div>
  );
}
