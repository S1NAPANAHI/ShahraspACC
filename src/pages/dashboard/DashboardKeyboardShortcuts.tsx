export function DashboardKeyboardShortcuts() {
  return (
    <details className="mt-8" aria-label="keyboard-shortcuts">
      <summary className="cursor-pointer flex items-center gap-2 text-sm text-text-secondary">
        <kbd className="px-2 py-1 text-xs font-mono rounded shrink-0 text-text-muted bg-surface-hover">
          ?
        </kbd>
        Keyboard Shortcuts
      </summary>
      <div className="mt-3 p-4 rounded-lg bg-surface-alt border-border">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 text-xs font-mono rounded shrink-0 text-text-muted bg-surface-hover">
              Cmd+K
            </kbd>
            <span className="font-medium text-text-primary">Command Palette</span>
          </div>
          <span className="text-text-secondary">Open command palette</span>

          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 text-xs font-mono rounded shrink-0 text-text-muted bg-surface-hover">
              N
            </kbd>
            <span className="font-medium text-text-primary">New Entry</span>
          </div>
          <span className="text-text-secondary">Create journal entry</span>

          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 text-xs font-mono rounded shrink-0 text-text-muted bg-surface-hover">
              I
            </kbd>
            <span className="font-medium text-text-primary">New Invoice</span>
          </div>
          <span className="text-text-secondary">Create invoice</span>

          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 text-xs font-mono rounded shrink-0 text-text-muted bg-surface-hover">
              E
            </kbd>
            <span className="font-medium text-text-primary">New Expense</span>
          </div>
          <span className="text-text-secondary">Create expense</span>

          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 text-xs font-mono rounded shrink-0 text-text-muted bg-surface-hover">
              T
            </kbd>
            <span className="font-medium text-text-primary">Trial Balance</span>
          </div>
          <span className="text-text-secondary">View trial balance</span>

          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 text-xs font-mono rounded shrink-0 text-text-muted bg-surface-hover">
              Esc
            </kbd>
            <span className="font-medium text-text-primary">Close Dialog</span>
          </div>
          <span className="text-text-secondary">Close search/notifications</span>
        </div>
      </div>
    </details>
  );
}
