import { RadioGroup, RadioGroupSegment } from "@/components/ui/radio-group";
import { segmentGroupClass } from "@/components/ui/segment";
import { LOG_STATUSES, STATUS_LABEL, type LogStatus } from "@/lib/log";

type StatusPickerProps = { value: LogStatus | null; onChange: (status: LogStatus) => void };

export function StatusPicker({ value, onChange }: StatusPickerProps) {
  return (
    <RadioGroup aria-label="Status" value={value} onValueChange={(status) => status && onChange(status)} className={segmentGroupClass}>
      {LOG_STATUSES.map((status) => (
        <RadioGroupSegment key={status} value={status}>
          {STATUS_LABEL[status]}
        </RadioGroupSegment>
      ))}
    </RadioGroup>
  );
}
