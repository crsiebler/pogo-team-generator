import { useId, useState, useRef, useEffect, useMemo } from 'react';
import { Input } from '@/components/atoms';

interface AutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
  suggestions: string[];
  placeholder?: string;
  disabled?: boolean;
}

export function AutocompleteInput({
  value,
  onChange,
  onSelect,
  suggestions,
  placeholder = 'Type to search...',
  disabled = false,
}: AutocompleteInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const id = useId();
  const [active, setActive] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on input value using useMemo
  const filteredSuggestions = useMemo(() => {
    if (value.length >= 2) {
      return suggestions
        .filter((suggestion) =>
          suggestion.toLowerCase().includes(value.toLowerCase()),
        )
        .slice(0, 10); // Limit to 10 suggestions
    }
    return [];
  }, [value, suggestions]);

  // Show suggestions when we have filtered results and input is focused
  const showSuggestions = isFocused && filteredSuggestions.length > 0;

  // Handle clicking outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActive(-1);
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setActive(-1);
    setIsFocused(true);
    onChange(event.target.value);
  };

  const handleSuggestionClick = (suggestion: string) => {
    onSelect(suggestion);
    setActive(-1);
    setIsFocused(false);
  };

  const handleClear = () => {
    onChange('');
    setActive(-1);
    containerRef.current?.querySelector('input')?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const count = filteredSuggestions.length;
      if (!count) return;
      event.preventDefault();
      const next =
        event.key === 'ArrowDown'
          ? (active + 1) % count
          : active <= 0
            ? count - 1
            : active - 1;
      setActive(next);
      setIsFocused(true);
      requestAnimationFrame(() =>
        document
          .getElementById(id + '-' + next)
          ?.scrollIntoView?.({ block: 'nearest' }),
      );
    } else if (
      event.key === 'Enter' &&
      showSuggestions &&
      filteredSuggestions[active]
    ) {
      event.preventDefault();
      handleSuggestionClick(filteredSuggestions[active]);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      setActive(-1);
      setIsFocused(false);
    }
  };

  const clearButtonClasses =
    'absolute top-1/2 right-2 -translate-y-1/2 grid place-items-center size-8 text-gray-600 hover:text-gray-700 focus-visible:outline-2 dark:text-gray-500 dark:hover:text-gray-300';

  const dropdownClasses =
    'absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-gray-300 bg-white shadow-lg sm:max-h-60 dark:border-gray-600 dark:bg-gray-800';

  const suggestionClasses =
    'block w-full px-4 py-3 text-left text-sm hover:bg-blue-50 focus:bg-blue-50 aria-selected:bg-blue-100 dark:aria-selected:bg-blue-900 sm:text-base dark:text-gray-100 dark:hover:bg-gray-700 dark:focus:bg-gray-700';

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          role="combobox"
          aria-label={placeholder}
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={showSuggestions ? id : undefined}
          aria-activedescendant={
            showSuggestions && filteredSuggestions[active]
              ? id + '-' + active
              : undefined
          }
          onBlur={() => {
            setActive(-1);
            setIsFocused(false);
          }}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full min-w-0 pr-10"
        />
        {value && !disabled && (
          <button
            onClick={handleClear}
            className={clearButtonClasses}
            aria-label="Clear input"
            type="button"
          >
            <svg
              className="h-4 w-4 sm:h-5 sm:w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      <span className="sr-only" role="status">
        {isFocused && value.length >= 2
          ? filteredSuggestions.length + ' suggestions'
          : ''}
      </span>
      {showSuggestions && (
        <div
          id={id}
          role="listbox"
          aria-label={placeholder}
          className={dropdownClasses}
        >
          {filteredSuggestions.map((suggestion, index) => (
            <div
              role="option"
              tabIndex={-1}
              aria-selected={active === index}
              id={id + '-' + index}
              onMouseDown={(event) => event.preventDefault()}
              onKeyDown={handleKeyDown}
              key={suggestion}
              onClick={() => handleSuggestionClick(suggestion)}
              className={`${suggestionClasses} ${
                index === 0 ? 'rounded-t-lg' : ''
              } ${
                index === filteredSuggestions.length - 1 ? 'rounded-b-lg' : ''
              }`}
            >
              {active === index && <span aria-hidden="true">✓ </span>}
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
