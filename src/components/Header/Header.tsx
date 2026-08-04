import { SearchIcon, FilterIcon, MoreIcon } from '../Icons/Icons'
import { SearchBar } from '../SearchBar/SearchBar'
import { ContextMenu } from '../ContextMenu/ContextMenu'
import type { MenuEntry } from '../ContextMenu/ContextMenu'
import styles from './Header.module.css'

interface HeaderProps {
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  searchQuery: string
  onSearchChange: (query: string) => void
  onFilterOpen: () => void
  onSettingsOpen: () => void
  activeFilterCount: number
}

export function Header({ searchOpen, setSearchOpen, searchQuery, onSearchChange, onFilterOpen, onSettingsOpen, activeFilterCount }: HeaderProps) {
  const menuItems: MenuEntry[] = [
    { type: 'item', label: 'Settings', onClick: onSettingsOpen },
  ]

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        {searchOpen ? (
          <div style={{ flex: 1, minWidth: 0 }}>
            <SearchBar
              open={searchOpen}
              onClose={() => setSearchOpen(false)}
              query={searchQuery}
              onChange={onSearchChange}
            />
          </div>
        ) : (
          <>
            <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
              <span style={{ display: 'contents' }}>
                <span className={styles.crumbCurrent} aria-current="page">Jira Integration</span>
              </span>
            </nav>
            <button className={styles.actionButton} onClick={() => setSearchOpen(true)} aria-label="Search" tabIndex={0}>
              <SearchIcon />
            </button>
          </>
        )}

        <div className={styles.actions}>
          <button className={styles.actionButton} onClick={onFilterOpen} aria-label="Filters" tabIndex={0}>
            <FilterIcon />
            {activeFilterCount > 0 && (
              <span className={styles.badge}>{activeFilterCount}</span>
            )}
          </button>
          <ContextMenu
            items={menuItems}
            trigger={
              <button className={styles.actionButton} aria-label="More" tabIndex={0}>
                <MoreIcon />
              </button>
            }
          />
        </div>
      </div>

      <div className={styles.titleRow}>
        <div className={styles.title}>Ticket List</div>
      </div>
    </div>
  )
}
