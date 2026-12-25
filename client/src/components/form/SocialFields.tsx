import { iconMap } from "@/components/ui/social-icons";
import { Input } from "@/components/ui/input";
import { type SocialHandles, socialNetworks } from "@/lib/socials";

interface SocialFieldsProps {
  value: SocialHandles;
  onChange: (value: SocialHandles) => void;
}

const SocialFields = ({ value, onChange }: SocialFieldsProps) => (
  <fieldset>
    <legend className="mb-2 text-sm font-medium">Social profiles</legend>
    <div className="grid gap-2 sm:grid-cols-2">
      {socialNetworks.map(({ id, label, prefix }) => (
        <label
          key={id}
          className="flex h-11 items-center gap-2.5 rounded-lg border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring"
        >
          <span className="text-muted-foreground [&_svg]:size-4">
            {iconMap[id as keyof typeof iconMap]}
          </span>
          <span className="sr-only">{label}</span>
          <Input
            value={value[id] ?? ""}
            onChange={(event) =>
              onChange({ ...value, [id]: event.target.value })
            }
            placeholder={prefix ? `${label} handle` : "yoursite.com"}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="h-full border-0 bg-transparent px-0 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </label>
      ))}
    </div>
  </fieldset>
);

export default SocialFields;
