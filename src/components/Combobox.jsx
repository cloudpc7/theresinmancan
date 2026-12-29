import { useId, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Input from './Input.jsx';
import { classNames } from '../utils/classNames.js';
import { onFocusLeave } from '../utils/navigation.js';
import { searchItems } from '../utils/searchItems.js';

const NONE = -1;

// A search field with a list of suggestions, for the mouse and the keyboard (arrows, Enter and Escape).
// options: a list of names. The suggestions are the ones that match what was typed.
// allLabel: the text of the first suggestion, which empties the field.
export default function Combobox({ label, allLabel, options, value, onChange, className }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(NONE);
  const inputRef = useRef(null);
  const listId = useId();

  const matches = searchItems(options.map((name) => ({ name })), value, ['name']);
  const suggestions = [{ name: allLabel, value: '' }, ...matches.map(({ name }) => ({ name, value: name }))];
  const getOptionId = (index) => `${listId}-${index}`;

  const setOpen = (open) => {
    setIsOpen(open);
    setActiveIndex(NONE);
  };
  const choose = (newValue) => {
    onChange(newValue);
    setOpen(false);
  };

  const moveActive = (step) => {
    setIsOpen(true);
    setActiveIndex((index) => {
      if (index === NONE) return step > 0 ? 0 : suggestions.length - 1;
      return (index + step + suggestions.length) % suggestions.length;
    });
  };
  const keyActions = {
    ArrowDown: () => moveActive(1),
    ArrowUp: () => moveActive(-1),
    Enter: () => (activeIndex === NONE ? setOpen(false) : choose(suggestions[activeIndex].value)),
    Escape: () => (isOpen ? setOpen(false) : onChange('')),
  };
  const onKeyDown = (event) => {
    if (!keyActions[event.key]) return;
    event.preventDefault();
    keyActions[event.key]();
  };

  return (
    <div
      onBlur={onFocusLeave(() => setOpen(false))}
      className={classNames('relative font-body text-body text-primary-950 min-[112.5rem]:text-body-lg', className)}
    >
      <div className="flex h-12 items-center gap-2.5 rounded-small border-[1.5px] border-primary-700 bg-white px-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-primary-600">
        <Icon size={18} viewBox="0 0 18 18" className="shrink-0 text-primary-700">
          <path d="M13 7.5A5.5 5.5 0 1 1 2 7.5a5.5 5.5 0 0 1 11 0ZM12 12l4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </Icon>
        <Input
          ref={inputRef}
          label={label}
          placeholder={label}
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex === NONE ? undefined : getOptionId(activeIndex)}
          autoComplete="off"
          enterKeyHint="search"
          value={value}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 [&_input]:w-full [&_input]:text-ellipsis [&_input]:outline-none [&_input]:placeholder:text-primary-950 [&_label]:sr-only"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              choose('');
              inputRef.current.focus();
            }}
            className="grid size-6.5 shrink-0 place-items-center rounded-full text-primary-950 transition-colors hover:bg-primary-100 focus-visible:outline-3 focus-visible:outline-primary-600"
          >
            <Icon size={14} viewBox="0 0 14 14">
              <path d="M2 2l10 10M12 2L2 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </Icon>
          </button>
        )}
      </div>

      <ul
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-20 mt-2 flex max-h-[min(28rem,60svh)] flex-col gap-0.5 overflow-y-auto rounded-small border border-primary-200 bg-white p-2 shadow-dropdown"
      >
        {isOpen &&
          suggestions.map(({ name, value: newValue }, index) => (
            <li
              key={name}
              ref={(option) => {
                if (index === activeIndex) option?.scrollIntoView?.({ block: 'nearest' });
              }}
              id={getOptionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()} // keeps the focus in the field
              onClick={() => choose(newValue)}
              className={classNames(
                'shrink-0 cursor-pointer rounded-field px-2.5 py-2 hover:bg-primary-100',
                index === 0 && 'font-semibold text-primary-700',
                index === activeIndex && 'bg-primary-100',
              )}
            >
              {name}
            </li>
          ))}
      </ul>
    </div>
  );
}
