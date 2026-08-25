export type AppTabId = 'clock' | 'compare'

export interface AppTabsProps {
  activeTab: AppTabId
  onTabChange: (tab: AppTabId) => void
}

const TABS: Array<{ id: AppTabId; label: string }> = [
  { id: 'clock', label: 'Clock' },
  { id: 'compare', label: 'Compare' },
]

/** Switches the main view between the single-location clock and the two-location Compare tab. */
export function AppTabs({ activeTab, onTabChange }: AppTabsProps) {
  return (
    <div className="app-tabs" role="tablist" aria-label="View">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={activeTab === tab.id}
          aria-controls={`tabpanel-${tab.id}`}
          className="app-tabs__tab"
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
