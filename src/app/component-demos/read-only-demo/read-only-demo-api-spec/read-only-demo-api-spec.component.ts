import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextCodeComponent } from '../../../components/text-code/text-code.component';

type InputDoc = readonly [name: string, type: string, fieldDefault: string | null, wrapperDefault: string | null, description: string];

@Component({
  selector: 'app-read-only-demo-api-spec',
  imports: [TextCodeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './read-only-demo-api-spec.component.html',
  styleUrl: './read-only-demo-api-spec.component.scss',
})
export class ReadOnlyDemoApiSpecComponent {
  protected readonly inputs: readonly InputDoc[] = [
    ['label', 'string', 'undefined', null, 'Displayed label. The wrapper extracts its label from the projected mat-label.'],
    ['value', 'any', 'undefined', 'undefined', 'Value to display. The wrapper can also read a named reactive input from its form group.'],
    ['readonly', 'boolean', null, 'true', 'Shows the read-only representation and hides the projected editable field.'],
    ['useProjectedContent', 'boolean', 'false', null, 'Displays projected content in place of the read-only input.'],
    ['textAlign', "'left' | 'right'", "'left'", "'left'", 'Aligns the displayed single-line value.'],
    ['textOverflow', "'ellipsis' | 'clip' | ''", "'ellipsis'", null, 'Controls clipping and the overflow tooltip for single-line values.'],
    ['formatNumber', 'boolean', 'false', 'false', 'Formats a numeric value using the active locale.'],
    ['decimalPlaces', 'number', '2', '2', 'Controls precision when formatting numbers.'],
    ['roundDisplayValue', 'boolean', 'false', 'false', 'Compatibility input. The read-only formatter does not use this option.'],
    ['autofillDecimals', 'boolean', 'false', 'false', 'Pads missing decimals when formatting numbers.'],
    ['unit', 'string | null', 'null', 'null', 'Optional unit rendered beside the value.'],
    ['unitPosition', "'left' | 'right'", "'left'", "'left'", 'Positions the unit relative to the value.'],
    ['errorMessage', 'string | null', 'null', 'null', 'Optional Material form-field error.'],
    ['id', 'string', 'undefined', 'undefined', 'ID of the rendered read-only input or textarea.'],
    ['multiline', 'boolean', 'false', 'false', 'Renders a textarea for the read-only value.'],
    ['rows', 'number', '2', 'undefined', 'Requested row count for multiline values.'],
    ['shrinkIfEmpty', 'boolean', 'false', 'false', 'Reduces an empty multiline value to one row.'],
    ['multilineAutoSize', 'boolean', 'false', 'false', 'Enables CDK textarea autosizing.'],
    ['prefix', 'string', 'undefined', 'undefined', 'Material icon displayed before the value.'],
    ['suffix', 'string', 'undefined', 'undefined', 'Material icon displayed after the value.'],
    ['hideIconInReadOnlyMode', 'boolean', null, 'false', 'Compatibility input. This option currently has no effect.'],
  ];

  protected readonly components = [
    { selector: 'mad-readonly-form-field', defaultColumn: 2, payload: 'void' },
    { selector: 'mad-readonly-form-field-wrapper', defaultColumn: 3, payload: 'null' },
  ] as const;
}
