import { iconMap } from "@/components/ui/social-icons";
import { Input } from "@/components/ui/input";
import { type SocialHandles, socialNetworks } from "@/lib/socials";

interface SocialFieldsProps {
  value: SocialHandles;
  onChange: (value: SocialHandles) => void;
}

const SocialFields = ({ value, onChange }: SocialFieldsProps) => (
  <fieldset>
    <legend className="text-sm font-medium">Social profiles</legend>
    <p id="social-note" className="mb-3 mt-1 text-sm text-muted-foreground">
      Type a username or paste a URL. Empty ones are left out.
    </p>
    {/* Two columns only where a username still fits beside its label. */}
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16.5rem),1fr))] gap-2">
      {socialNetworks.map(({ id, label, prefix }) => (
        <label
          key={id}
          className="flex h-11 cursor-text items-center gap-2.5 rounded-lg border border-field bg-background px-3 focus-within:ring-2 focus-within:ring-ring"
        >
          <span aria-hidden className="text-muted-foreground [&_svg]:size-4">
            {iconMap[id as keyof typeof iconMap]}
          </span>
          <span className="w-[4.75rem] shrink-0 text-sm">{label}</span>
          <Input
            value={value[id] ?? ""}
            onChange={(event) =>
              onChange({ ...value, [id]: event.target.value })
            }
            inputMode={prefix ? undefined : "url"}
            placeholder={prefix ? "yourname" : "yoursite.com"}
            aria-describedby="social-note"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="h-full min-w-0 border-0 bg-transparent px-0 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </label>
      ))}
    </div>
  </fieldset>
);

export default SocialFields;
