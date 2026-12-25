interface SegmentedProps<Value extends string> {
  name: string;
  legend: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** One choice out of a few, all of them visible. */
const Segmented = <Value extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: SegmentedProps<Value>) => (
  <fieldset>
    <legend className="mb-2 text-sm font-medium leading-none">{legend}</legend>
    <div className="grid auto-cols-fr grid-flow-col rounded-lg bg-muted p-1">
      {options.map((option) => (
        <label
          key={option.value}
          className="cursor-pointer rounded-md px-3 py-2 text-center text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground has-[:checked]:bg-background has-[:checked]:text-foreground has-[:checked]:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  </fieldset>
);

export default Segmented;
