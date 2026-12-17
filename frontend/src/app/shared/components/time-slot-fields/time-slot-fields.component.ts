import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect, MatSelectTrigger } from '@angular/material/select';

import { defaultEnd, durationLabel, endTimes, startTimes } from '../../utils/time-slots';

@Component({
  selector: 'app-time-slot-fields',
  imports: [ReactiveFormsModule, MatError, MatFormField, MatLabel, MatOption, MatSelect, MatSelectTrigger],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './time-slot-fields.component.html',
  styleUrl: './time-slot-fields.component.css',
})
export class TimeSlotFieldsComponent {
  readonly start = input.required<FormControl<string>>();
  readonly end = input.required<FormControl<string>>();
  readonly date = input.required<string>();

  protected readonly startTimes = startTimes;
  protected readonly endTimes = endTimes;
  protected readonly durationLabel = durationLabel;

  protected keepEndValid(): void {
    const start = this.start().value;
    if (!endTimes(start).includes(this.end().value)) {
      this.end().setValue(defaultEnd(start));
    }
  }
}
