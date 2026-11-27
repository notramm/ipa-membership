import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toDisplay(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return iso;
}

function toISO(display) {
  if (!display || typeof display !== 'string') return '';
  const trimmed = display.trim();
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y.padStart(4, '0')}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  const ymd = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(trimmed);
  if (ymd) {
    const [, y, m, d] = ymd;
    return `${y.padStart(4, '0')}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return trimmed;
}

function parseISODate(str) {
  if (!str || typeof str !== 'string') return null;
  const isoStr = toISO(str);
  const match = isoStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const y = parseInt(match[1], 10);
  const m = parseInt(match[2], 10) - 1;
  const d = parseInt(match[3], 10);
  const test = new Date(Date.UTC(y, m, d));
  if (test.getUTCFullYear() === y && test.getUTCMonth() === m && test.getUTCDate() === d) {
    return { year: y, month: m, day: d, dateStr: isoStr };
  }
  return null;
}

function formatISODate(year, month, day) {
  const y = String(year).padStart(4, '0');
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DatePicker = forwardRef(function DatePicker(
  {
    id,
    name,
    value: controlledValue,
    defaultValue,
    onChange,
    onBlur,
    error,
    placeholder = 'DD/MM/YYYY',
    min = '1940-01-01',
    max,
    disabled = false,
    className = '',
    ...rest
  },
  ref
) {
  const innerRef = useRef(null);
  useImperativeHandle(ref, () => innerRef.current);

  const containerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  // Initialize input text value (formatted as DD/MM/YYYY for display)
  const initialStr = controlledValue !== undefined ? controlledValue : (defaultValue || '');
  const [inputValue, setInputValue] = useState(() => toDisplay(initialStr));

  // Synchronize with external value changes
  useEffect(() => {
    if (controlledValue !== undefined) {
      setInputValue(toDisplay(controlledValue || ''));
    }
  }, [controlledValue]);

  // Determine current viewing month & year for the calendar popover
  const today = new Date();
  const currentParsed = parseISODate(inputValue);
  const maxParsed = parseISODate(max);
  const minParsed = parseISODate(min);

  const defaultYear = currentParsed ? currentParsed.year : (maxParsed ? maxParsed.year : today.getFullYear() - 25);
  const defaultMonth = currentParsed ? currentParsed.month : (maxParsed ? maxParsed.month : 0);

  const [viewYear, setViewYear] = useState(defaultYear);
  const [viewMonth, setViewMonth] = useState(defaultMonth);

  // Update calendar view when input value changes to a valid date
  useEffect(() => {
    const parsed = parseISODate(inputValue);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [inputValue]);

  // Close calendar popover on click outside or Escape
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setIsOpen(false);
        innerRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Set date programmatically and trigger form events
  function selectDate(dateStr) {
    const displayVal = toDisplay(dateStr);
    setInputValue(displayVal);
    if (innerRef.current) {
      innerRef.current.value = dateStr;
      // Dispatch synthetic event for React Hook Form and standard listeners
      innerRef.current.dispatchEvent(new Event('input', { bubbles: true }));
      innerRef.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (onChange) {
      onChange({ target: { name, value: dateStr } });
    }
    setIsOpen(false);
    innerRef.current?.focus();
  }

  function handleInputChange(e) {
    const val = e.target.value;
    setInputValue(val);
    const isoVal = toISO(val);
    if (innerRef.current) {
      innerRef.current.value = isoVal;
    }
    if (onChange) {
      onChange({ target: { name, value: isoVal } });
    }
  }

  function handleInputBlur(e) {
    if (inputValue) {
      const iso = toISO(inputValue);
      if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
        setInputValue(toDisplay(iso));
      }
    }
    if (onBlur) {
      onBlur(e);
    }
  }

  // Month navigation
  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  }

  // Year options for quick select
  const minYear = minParsed ? minParsed.year : 1940;
  const maxYear = maxParsed ? maxParsed.year : today.getFullYear();
  const yearOptions = [];
  for (let y = maxYear; y >= minYear; y--) {
    yearOptions.push(y);
  }

  // Generate day grid for viewMonth / viewYear
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sunday
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const calendarDays = [];

  // Trailing days from previous month
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    calendarDays.push({
      day: daysInPrevMonth - i,
      month: viewMonth - 1,
      year: viewYear,
      isCurrentMonth: false,
      isDisabled: true
    });
  }

  // Days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatISODate(viewYear, viewMonth, d);
    let isDisabled = false;
    if (min && dateStr < min) isDisabled = true;
    if (max && dateStr > max) isDisabled = true;

    const isSelected = currentParsed &&
      currentParsed.year === viewYear &&
      currentParsed.month === viewMonth &&
      currentParsed.day === d;

    const isToday = today.getFullYear() === viewYear &&
      today.getMonth() === viewMonth &&
      today.getDate() === d;

    calendarDays.push({
      day: d,
      month: viewMonth,
      year: viewYear,
      dateStr,
      isCurrentMonth: true,
      isDisabled,
      isSelected,
      isToday
    });
  }

  // Leading days from next month to fill grid
  const remainingSlots = 42 - calendarDays.length;
  if (remainingSlots < 7) {
    for (let i = 1; i <= remainingSlots; i++) {
      calendarDays.push({
        day: i,
        month: viewMonth + 1,
        year: viewYear,
        isCurrentMonth: false,
        isDisabled: true
      });
    }
  }

  return (
    <div className="date-picker-container" ref={containerRef}>
      <div className="date-picker-input-wrapper">
        <input
          ref={innerRef}
          id={id}
          name={name}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          className={`field__input date-picker-input${error ? ' field__input--error' : ''} ${className}`}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          {...rest}
        />
        <button
          type="button"
          className="date-picker-toggle-btn"
          onClick={() => setIsOpen(open => !open)}
          disabled={disabled}
          aria-label={isOpen ? 'Close calendar' : 'Open calendar to select date'}
          tabIndex={0}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <circle cx="8" cy="14" r="1" fill="currentColor" />
            <circle cx="12" cy="14" r="1" fill="currentColor" />
            <circle cx="16" cy="14" r="1" fill="currentColor" />
            <circle cx="8" cy="18" r="1" fill="currentColor" />
            <circle cx="12" cy="18" r="1" fill="currentColor" />
          </svg>
        </button>
      </div>

      {/* Custom Calendar Popover */}
      {isOpen && (
        <div
          className="date-picker-popover"
          role="dialog"
          aria-label="Date selection calendar"
          aria-modal="true"
        >
          {/* Header with Month/Year selectors and navigation */}
          <div className="date-picker-header">
            <button
              type="button"
              className="date-picker-nav-btn"
              onClick={prevMonth}
              aria-label="Previous month"
            >
              ‹
            </button>

            <div className="date-picker-selectors">
              <select
                className="date-picker-select"
                value={viewMonth}
                onChange={e => setViewMonth(parseInt(e.target.value, 10))}
                aria-label="Select month"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx}>{m}</option>
                ))}
              </select>

              <select
                className="date-picker-select"
                value={viewYear}
                onChange={e => setViewYear(parseInt(e.target.value, 10))}
                aria-label="Select year"
              >
                {yearOptions.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="date-picker-nav-btn"
              onClick={nextMonth}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          {/* Weekday Names */}
          <div className="date-picker-weekdays" aria-hidden="true">
            {WEEKDAY_NAMES.map(w => (
              <span key={w} className="date-picker-weekday">{w}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="date-picker-grid" role="grid">
            {calendarDays.map((item, idx) => {
              if (!item.isCurrentMonth) {
                return (
                  <span
                    key={`muted-${idx}`}
                    className="date-picker-day date-picker-day--muted"
                    aria-hidden="true"
                  >
                    {item.day}
                  </span>
                );
              }

              return (
                <button
                  key={item.dateStr}
                  type="button"
                  data-date={item.dateStr}
                  className={`date-picker-day${item.isSelected ? ' date-picker-day--selected' : ''}${item.isToday ? ' date-picker-day--today' : ''}`}
                  disabled={item.isDisabled}
                  onClick={() => selectDate(item.dateStr)}
                  aria-label={`${item.day} ${MONTH_NAMES[item.month]} ${item.year}`}
                  aria-pressed={item.isSelected}
                >
                  {item.day}
                </button>
              );
            })}
          </div>

          {/* Footer with Clear & Close actions */}
          <div className="date-picker-footer">
            <button
              type="button"
              className="date-picker-action-btn"
              onClick={() => selectDate('')}
            >
              Clear
            </button>
            <button
              type="button"
              className="date-picker-action-btn date-picker-action-btn--primary"
              onClick={() => setIsOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

export default DatePicker;
