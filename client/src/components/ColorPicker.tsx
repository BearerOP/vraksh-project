import { useEffect, useState } from "react";
import {
  type HsvaColor,
  hexToHsva,
  hsvaToRgbaString,
  rgbaToHsva,
  validHex,
} from "@uiw/color-convert";
import Chrome from "@uiw/react-color-chrome";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  /** What the colour is for, such as "Link text". */
  label: string;
  /** As `rgba(14,165,233,1)`. Empty while the template decides. */
  color: string;
  /** Where the picker starts when there is no colour yet. */
  fallback: string;
  onChange: (color: string) => void;
}

const presets = [
  { name: "Black", color: "rgba(0,0,0,1)" },
  { name: "White", color: "rgba(255,255,255,1)" },
  { name: "Grey", color: "rgba(107,114,128,1)" },
  { name: "Slate", color: "rgba(30,41,59,1)" },
  { name: "Red", color: "rgba(239,68,68,1)" },
  { name: "Orange", color: "rgba(249,115,22,1)" },
  { name: "Yellow", color: "rgba(234,179,8,1)" },
  { name: "Green", color: "rgba(34,197,94,1)" },
  { name: "Sky", color: "rgba(14,165,233,1)" },
  { name: "Blue", color: "rgba(59,130,246,1)" },
  { name: "Violet", color: "rgba(139,92,246,1)" },
  { name: "Pink", color: "rgba(236,72,153,1)" },
];

const toHsva = (color: string): HsvaColor => {
  // Trees from before this picker stored hex.
  if (validHex(color)) return hexToHsva(color);
  const [r = 0, g = 0, b = 0, a = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return rgbaToHsva({ r, g, b, a });
};

const sameColor = (one: string, other: string) =>
  one.replace(/\s/g, "") === other.replace(/\s/g, "");

const ColorPicker = ({
  label,
  color,
  fallback,
  onChange,
}: ColorPickerProps) => {
  // Kept here as well: grey has no hue, so reading the colour back from
  // `color` would lose the hue while dragging.
  const [hsva, setHsva] = useState(() => toHsva(color || fallback));

  useEffect(() => {
    if (!color) return;
    setHsva((current) =>
      sameColor(hsvaToRgbaString(current), color) ? current : toHsva(color)
    );
  }, [color]);

  return (
    <div role="group" aria-label={`${label} colour`} className="space-y-4">
      <div className="grid grid-cols-6 gap-2">
        {presets.map((preset) => {
          const selected = sameColor(preset.color, color);
          return (
            <button
              key={preset.name}
              type="button"
              aria-label={preset.name}
              aria-pressed={selected}
              onClick={() => onChange(preset.color)}
              className={cn(
                "size-8 justify-self-center rounded-full ring-offset-2 ring-offset-popover transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]",
                selected && "ring-2 ring-primary"
              )}
              style={{ backgroundColor: preset.color }}
            />
          );
        })}
      </div>
      <Chrome
        color={hsva}
        showAlpha
        showTriangle={false}
        onChange={({ hsva: next }) => {
          setHsva(next);
          onChange(hsvaToRgbaString(next));
        }}
        style={{
          width: "100%",
          border: 0,
          boxShadow: "none",
          background: "transparent",
        }}
      />
    </div>
  );
};

export default ColorPicker;
