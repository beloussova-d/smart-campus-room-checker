import { INPUT_CLASS, LABEL_CLASS } from './formStyles';

type TimeFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export default function TimeField({ label, value, onChange }: TimeFieldProps) {
  return (
    <label className="block">
      <span className={LABEL_CLASS}>{label}</span>
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLASS}
      />
    </label>
  );
}
