import React, { useRef, useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { TextInput, ClickableTile } from '@carbon/react';
import { useFormContext, useController } from 'react-hook-form';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { processRules, getFieldAttributes } from './FormUtils';

const AbstractTextInput = ({
  name,
  rules,
  labelText,
  placeholder,
  infoText,
  helperText,
  readOnly,
  required,
  maxLength,
  minLength,
  pattern,
  validate,
  disabled,
  onChange,
  onBlur,
  deps,
  size,
  abstractCompletions = [],
  ...props
}) => {
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, {
    required,
    maxLength,
    minLength,
    pattern,
    validate,
    disabled,
    onChange,
    onBlur,
    deps
  });

  const { control } = useFormContext();
  const { field, fieldState } = useController({
    name,
    control,
    rules: processedRules
  });

  const id = control?._options?.name ? `${control._options.name}.${name}` : name;
  const inputRef = useRef();
  const containerRef = useRef();
  const dropdownRef = useRef();

  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
    openUpward: false
  });

  const updateDropdownPosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const openUpward = spaceBelow < 150 && spaceAbove > spaceBelow;

      let dropdownHeight = 0;
      if (dropdownRef.current) {
        dropdownHeight = dropdownRef.current.offsetHeight;
      }

      const top = openUpward ? rect.top + window.scrollY - dropdownHeight : rect.bottom + window.scrollY;

      const left = rect.left + window.scrollX;
      const width = rect.width;

      setDropdownPosition({ top, left, width, openUpward });

      const root = document.documentElement;
      root.style.setProperty('--dropdown-top', `${top}px`);
      root.style.setProperty('--dropdown-left', `${left}px`);
      root.style.setProperty('--dropdown-width', `${width}px`);
    }
  };

  useEffect(() => {
    updateDropdownPosition();

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', updateDropdownPosition);
    window.addEventListener('scroll', updateDropdownPosition, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', updateDropdownPosition);
      window.removeEventListener('scroll', updateDropdownPosition, true);
    };
  }, [field.value, suggestions]);

  const getTriggerContext = (value, cursorPos) => {
    for (const group of abstractCompletions) {
      const { trigger } = group;
      const lastTriggerIndex = value.lastIndexOf(trigger, cursorPos - 1);
      if (lastTriggerIndex !== -1) {
        const afterTrigger = value.slice(lastTriggerIndex + trigger.length, cursorPos);
        return { group, afterTrigger, lastTriggerIndex };
      }
    }
    return null;
  };

  const showSuggestionsForTrigger = (value, cursorPos) => {
    const context = getTriggerContext(value, cursorPos);
    if (context) {
      const { group, afterTrigger } = context;
      const lowerAfterTrigger = afterTrigger.toLowerCase();
      const filtered = group.completions.filter((c) => c.toLowerCase().startsWith(lowerAfterTrigger));

      setSuggestions(filtered.map((s) => `${group.trigger}${s}${group.closure}`));
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    field.onChange(value);
    showSuggestionsForTrigger(value, e.target.selectionStart);
  };

  const handleFocus = () => {
    setTimeout(() => {
      const input = inputRef.current;
      if (!input) return;

      const value = input.value;
      const cursorPos = input.selectionStart;
      showSuggestionsForTrigger(value, cursorPos);
    }, 0);
  };

  const handleSuggestionClick = (suggestion) => {
    const input = inputRef.current;
    const value = field.value;
    const cursorPos = input.selectionStart;

    const context = getTriggerContext(value, cursorPos);
    if (!context) return;

    const { lastTriggerIndex } = context;
    const before = value.slice(0, lastTriggerIndex);
    const after = value.slice(cursorPos);
    const newValue = `${before}${suggestion}${after}`;
    field.onChange(newValue);

    setTimeout(() => {
      const newCursorPos = before.length + suggestion.length;
      input.setSelectionRange(newCursorPos, newCursorPos);
      input.focus();
    }, 0);

    setShowDropdown(false);
  };

  const renderDropdown = () => {
    if (!showDropdown || suggestions.length === 0) return null;

    return ReactDOM.createPortal(
      <div
        ref={dropdownRef}
        className={`abstract-textinput-suggestion-container ${dropdownPosition.openUpward ? 'dropdown-upward' : 'dropdown-downward'}`}
        onMouseDown={(e) => {
          e.stopPropagation();
          e.preventDefault();
        }}
      >
        {suggestions.map((s, i) => (
          <ClickableTile key={i} className="abstract-textinput-suggestion-item" onClick={() => handleSuggestionClick(s)}>
            {s}
          </ClickableTile>
        ))}
      </div>,
      document.body
    );
  };

  return (
    <div className="cds-abstract-textinput" ref={containerRef}>
      <TextInput
        autocomplete="off"
        id={id}
        name={field.name}
        labelText={labelText}
        placeholder={placeholder}
        helperText={helperText}
        disabled={disabled}
        readOnly={readOnly}
        value={field.value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={field.onBlur}
        invalid={fieldState.invalid}
        invalidText={fieldState.error?.message}
        ref={(el) => {
          field.ref(el);
          inputRef.current = el;
        }}
        {...getFieldAttributes(
          {
            fieldType: 'TextInput',
            name,
            labelText,
            placeholder,
            infoText,
            required: processedRules.required,
            readOnly,
            size
          },
          t,
          control
        )}
        {...props}
      />
      {renderDropdown()}
    </div>
  );
};

export default AbstractTextInput;

AbstractTextInput.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The placeholder to assign to the form field */
  placeholder: PropTypes.string,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** The help text to assign to the form field */
  helperText: PropTypes.string,
  /** Whether the form field is read-only */
  readOnly: PropTypes.bool,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** The maximum length of the form field value */
  maxLength: PropTypes.number,
  /** The minimum length of the form field value */
  minLength: PropTypes.number,
  /** The pattern to validate the form field value */
  pattern: PropTypes.string,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func,
  /** The function to call when the form field loses focus */
  onBlur: PropTypes.func,
  /** Specify the size of the component. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string),
  /** The validation rules for the form field */
  rules: PropTypes.object,
  /**
   * Define abstarct completions where -
   *
   * Trigger: String that triggers this completion type.
   *
   * Completions: Array of completion values. This can be used if all possible completions are known beforehand.
   *
   * Closure: String that appends at the end.
   */
  abstractCompletions: PropTypes.arrayOf(
    PropTypes.shape({
      trigger: PropTypes.string.isRequired,
      completions: PropTypes.arrayOf(PropTypes.string).isRequired,
      closure: PropTypes.string.isRequired
    })
  ).isRequired
};

AbstractTextInput.defaultProps = {
  infoText: '',
  helperText: '',
  placeholder: '',
  rules: {},
  disabled: false,
  readOnly: false,
  required: false,
  maxLength: null,
  minLength: null,
  pattern: '',
  validate: null,
  onChange: null,
  onBlur: null,
  deps: [],
  abstractCompletions: []
};
