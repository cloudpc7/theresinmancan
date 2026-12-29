import { classNames } from '../utils/classNames.js';

// A row of buttons where one option is on at a time. options: [{ value, label }].
// Give it a value that isn't an option to show them all as off.
export default function Filter({ label, options, value, onChange, className }) {
  return (
    <div role="group" aria-label={label} className={classNames('flex flex-wrap gap-2 font-body text-label', className)}>
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isOn}
            onClick={() => onChange(option.value)}
            className={classNames(
              'rounded-full border border-primary-700 px-4 py-2.5 transition-colors duration-150 ease-[ease-out] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-600 min-[112.5rem]:px-5 min-[112.5rem]:text-body-lg min-[112.5rem]:font-semibold',
              isOn ? 'bg-primary-700 text-white' : 'bg-white text-primary-700 hover:bg-primary-200 hover:text-primary-950',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
