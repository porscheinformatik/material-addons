import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { ReadOnlyFormFieldComponent } from '@porscheinformatik/material-addons';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ReadonlyReactiveFormExample } from './readonly-examples/readonly-reactive-form.example';
import reactiveFormSource from './readonly-examples/readonly-reactive-form.example.ts?example-source';
import { ReadonlyValuesExample } from './readonly-examples/readonly-values.example';
import readonlyValuesSource from './readonly-examples/readonly-values.example.ts?example-source';

interface ReadonlyStoryArgs {
  label: string;
  value: number;
  formatNumber: boolean;
  decimalPlaces: number;
  autofillDecimals: boolean;
  unit: string;
  unitPosition: 'left' | 'right';
  textAlign: 'left' | 'right';
  multiline: boolean;
  rows: number;
  errorMessage: string;
}

const meta = {
  title: 'Components/Readonly Form Field',
  parameters: { layout: 'padded', controls: { expanded: true } },
  tags: ['autodocs'],
  args: {
    label: 'Distance',
    value: 1234.5,
    formatNumber: true,
    decimalPlaces: 2,
    autofillDecimals: true,
    unit: 'km',
    unitPosition: 'right',
    textAlign: 'left',
    multiline: false,
    rows: 3,
    errorMessage: '',
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'number' },
    formatNumber: { control: 'boolean' },
    decimalPlaces: { control: { type: 'number', min: 0, max: 10, step: 1 } },
    autofillDecimals: { control: 'boolean' },
    unit: { control: 'text' },
    unitPosition: { control: 'select', options: ['left', 'right'] },
    textAlign: { control: 'select', options: ['left', 'right'] },
    multiline: { control: 'boolean' },
    rows: { control: { type: 'number', min: 1, step: 1 } },
    errorMessage: { control: 'text' },
  },
} satisfies Meta<ReadonlyStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  decorators: [
    moduleMetadata({
      imports: [ReadOnlyFormFieldComponent],
      providers: [{ provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } }],
    }),
  ],
  render: (args) => ({
    props: args,
    template: `
      <mad-readonly-form-field
        [label]="label"
        [value]="value"
        [formatNumber]="formatNumber"
        [decimalPlaces]="decimalPlaces"
        [autofillDecimals]="autofillDecimals"
        [unit]="unit"
        [unitPosition]="unitPosition"
        [textAlign]="textAlign"
        [multiline]="multiline"
        [rows]="rows"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export const DisplayValues: Story = {
  decorators: [moduleMetadata({ imports: [ReadonlyValuesExample] })],
  render: () => ({ template: '<app-readonly-values-example />' }),
  parameters: {
    controls: { disable: true },
    docs: { source: { code: readonlyValuesSource, language: 'typescript', type: 'code' } },
  },
};

export const ReactiveFormWrapper: Story = {
  decorators: [moduleMetadata({ imports: [ReadonlyReactiveFormExample] })],
  render: () => ({ template: '<app-readonly-reactive-form-example />' }),
  parameters: {
    controls: { disable: true },
    docs: { source: { code: reactiveFormSource, language: 'typescript', type: 'code' } },
  },
};
