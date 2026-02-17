import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

type DropdownOption = {
  value: string;
  label: string;
  subtitle?: string;
  avatarUrl?: string;
};

type CustomDropdownProps = {
  id?: string;
  name?: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  size?: 'default' | 'compact';
};

function CustomDropdown({
  id,
  name,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Search...',
  size = 'default',
}: CustomDropdownProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState('');

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const normalized = query.trim().toLowerCase();
    return options.filter((option) => {
      const haystack = `${option.label} ${option.subtitle ?? ''}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [options, query, searchable]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeElement = listRef.current.querySelector<HTMLLIElement>(`[data-index="${activeIndex}"]`);
    activeElement?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open, filteredOptions]);

  useEffect(() => {
    if (!open) return;

    const selectedIndex = filteredOptions.findIndex((option) => option.value === value);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [filteredOptions, open, value]);

  useEffect(() => {
    if (!open || !searchable) return;
    searchRef.current?.focus();
  }, [open, searchable]);

  const handlePick = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    setQuery('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) => Math.min(prev + 1, filteredOptions.length - 1));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) => Math.max(prev - 1, 0));
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const activeOption = options[activeIndex];
      const activeFilteredOption = filteredOptions[activeIndex];
      if (activeFilteredOption ?? activeOption) {
        handlePick((activeFilteredOption ?? activeOption).value);
      }
      return;
    }

    if (event.key === 'Escape') {
      setOpen(false);
      setQuery('');
    }
  };

  return (
    <div ref={rootRef} className={`custom-dropdown ${size === 'compact' ? 'custom-dropdown--compact' : ''}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id ? `${id}-listbox` : undefined}
        className="custom-dropdown__trigger"
        disabled={disabled}
        onClick={() => {
          setOpen((prev) => !prev);
          if (open) setQuery('');
        }}
        onKeyDown={handleKeyDown}
      >
        <span className={selectedOption ? '' : 'text-[var(--muted)]'}>
          {selectedOption?.label ?? placeholder}
        </span>
        <svg
          className={`custom-dropdown__icon ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="custom-dropdown__menu">
          {searchable && (
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              className="custom-dropdown__search"
              placeholder={searchPlaceholder}
            />
          )}

          <ul
            id={id ? `${id}-listbox` : undefined}
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            className="max-h-[190px] overflow-y-auto"
          >
            {filteredOptions.length === 0 && (
              <li className="custom-dropdown__option text-[var(--muted)]">No matching results</li>
            )}
            {filteredOptions.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = index === activeIndex;
              return (
                <li
                  key={option.value}
                  data-index={index}
                  role="option"
                  aria-selected={isSelected}
                  className={`custom-dropdown__option ${isSelected ? 'is-selected' : ''} ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handlePick(option.value)}
                >
                  <div className="custom-dropdown__option-body">
                    {option.avatarUrl && (
                      <img
                        src={option.avatarUrl}
                        alt={`${option.label} profile`}
                        className="h-7 w-7 rounded-full border border-[var(--stroke)] object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate">{option.label}</p>
                      {option.subtitle && <p className="text-xs text-[var(--muted)]">{option.subtitle}</p>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export type { DropdownOption };
export default CustomDropdown;
