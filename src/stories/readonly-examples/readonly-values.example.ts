import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { ReadOnlyFormFieldComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-readonly-values-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReadOnlyFormFieldComponent],
  providers: [{ provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } }],
  template: `
    <mad-readonly-form-field
      label="Distance"
      [value]="1234.5"
      [formatNumber]="true"
      [autofillDecimals]="true"
      unit="km"
      unitPosition="right"
    />
    <mad-readonly-form-field label="Notes" [multiline]="true" [rows]="3" [value]="notes" />
    <mad-readonly-form-field label="Reference" [useProjectedContent]="true">
      <a href="#reference-details">View reference details</a>
    </mad-readonly-form-field>
    <p id="reference-details">Reference number 42</p>
  `,
})
export class ReadonlyValuesExample {
  protected readonly notes = 'Inspection complete.\nNo follow-up needed.';
}
