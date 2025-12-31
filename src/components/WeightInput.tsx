import { Input } from "@/components/ui/input";

interface WeightInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const WeightInput = ({ value, onChange }: WeightInputProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow only numbers and decimal point
    const newValue = e.target.value.replace(/[^0-9.]/g, "");
    onChange(newValue);
  };

  return (
    <div className="flex items-center gap-3 w-full">
      <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
        Weight Lost
      </label>
      <div className="relative flex-1">
        <Input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder="0"
          maxLength={3}
          className="h-12 w-full text-lg font-bold text-center bg-secondary border-2 border-border 
                     focus:border-primary focus:ring-primary placeholder:text-muted-foreground/50"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
          kg
        </span>
      </div>
    </div>
  );
};
