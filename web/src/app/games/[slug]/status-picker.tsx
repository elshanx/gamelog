import { segmentClass, segmentGroupClass } from "@/components/class-names";
import { LOG_STATUSES, STATUS_LABEL, type LogStatus } from "@/lib/log";

type StatusPickerProps = { value: LogStatus | null; onChange: (status: LogStatus) => void };

export function StatusPicker({ value, onChange }: StatusPickerProps) {
  return (
    <fieldset>
      <legend className="sr-only">Status</legend>
      <div className={segmentGroupClass}>
        {LOG_STATUSES.map((status) => (
          <label key={status} className={segmentClass}>
            <input
              type="radio"
              name="status"
              value={status}
              checked={value === status}
              onChange={() => onChange(status)}
              className="sr-only"
            />
            {STATUS_LABEL[status]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
