import { StatusMark } from "@/components/status-mark";
import { LOG_STATUSES, type LogStatus } from "@/lib/log";

type StatusPickerProps = { value: LogStatus | null; onChange: (status: LogStatus) => void };

export function StatusPicker({ value, onChange }: StatusPickerProps) {
  return (
    <fieldset className="log-choices">
      <legend className="sr-only">Status</legend>
      {LOG_STATUSES.map((status) => (
        <label key={status} className="log-choice">
          <input
            type="radio"
            name="status"
            value={status}
            checked={value === status}
            onChange={() => onChange(status)}
            className="sr-only"
          />
          <span className="capitalize">
            <StatusMark status={status} />
          </span>
        </label>
      ))}
    </fieldset>
  );
}
