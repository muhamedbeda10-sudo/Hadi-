import { type Density, type TextSize, useWords } from "../foundation/provider";
import { SIZES } from "../words/sizes";
import { Button } from "./button";
import { Field } from "./field";
import { Segmented } from "./nav";
import { Dialog } from "./overlay";

export interface Sizes {
  text: TextSize;
  density: Exclude<Density, "board">;
}
/** Each person chooses the size of the words and the room between the rows, and sees the page change behind it: every press counts at once. The application keeps it, with `useStored` or on the account, and hands it to `HadiProvider` as `textSize` and `density`. */
export function SizeDialog({
  open,
  onClose,
  value,
  usual,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  value: Sizes;
  /** As the application begins. */
  usual: Sizes;
  onChange: (next: Sizes) => void;
}) {
  const t = useWords(SIZES),
    asBegun = value.text === usual.text && value.density === usual.density;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t.sizes}
      actions={
        <>
          <Button disabled={asBegun} onClick={() => onChange(usual)}>
            {t.usualSizes}
          </Button>
          <Button variant="main" onClick={onClose}>
            {t.done}
          </Button>
        </>
      }
    >
      <div className="hd-sizes hd-stack">
        <Field label={t.textSize}>
          <Segmented
            label={t.textSize}
            value={value.text}
            onChange={(text) => onChange({ ...value, text: text as TextSize })}
            options={(["usual", "large", "larger"] as const).map((v) => ({ value: v, label: t.textSizes[v] }))}
          />
        </Field>
        <Field label={t.roomSize}>
          <Segmented
            label={t.roomSize}
            value={value.density}
            onChange={(density) => onChange({ ...value, density: density as Sizes["density"] })}
            options={(["comfortable", "compact"] as const).map((v) => ({ value: v, label: t.roomSizes[v] }))}
          />
        </Field>
      </div>
    </Dialog>
  );
}
