import { reflectComponentType } from '@angular/core';
import type { Type } from '@angular/core';
import type { Meta, StoryContext, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { emitTransformCode, useEffect } from 'storybook/preview-api';
import { StepperPlayground } from './stepper-examples/playground';
import playgroundSource from './stepper-examples/playground.ts?example-source';
import { LinearFormsExample } from './stepper-examples/linear-forms.example';
import linearFormsSource from './stepper-examples/linear-forms.example.ts?example-source';
import { ValidationExample } from './stepper-examples/validation.example';
import validationSource from './stepper-examples/validation.example.ts?example-source';
import { CustomNavigationExample } from './stepper-examples/custom-navigation.example';
import customNavigationSource from './stepper-examples/custom-navigation.example.ts?example-source';
import { CompletionAndResetExample } from './stepper-examples/completion-and-reset.example';
import completionSource from './stepper-examples/completion-and-reset.example.ts?example-source';
import { StepOptionsExample } from './stepper-examples/step-options.example';
import stepOptionsSource from './stepper-examples/step-options.example.ts?example-source';

interface StepperStoryArgs {
  nextButtonLabel: string;
  doneButtonLabel: string;
  firstLabel: string;
  secondLabel: string;
  errorMessage: string;
  optional: boolean;
  editable: boolean;
}

const meta: Meta<StepperStoryArgs> = {
  title: 'Components/Stepper',
  tags: ['autodocs'],
  decorators: [componentWrapperDecorator((story) => `<div style="max-width: 760px">${story}</div>`)],
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    nextButtonLabel: { control: 'text', description: 'Next button text supplied by the consumer.' },
    doneButtonLabel: { control: 'text', description: 'Done button text supplied by the consumer.' },
    firstLabel: { control: 'text', description: 'First step label in this example.' },
    secondLabel: { control: 'text', description: 'Second step label in this example.' },
    errorMessage: { control: 'text', description: 'First step header error message.' },
    optional: { control: 'boolean', description: 'Allow skipping the first step.' },
    editable: { control: 'boolean', description: 'Allow returning to the first step after leaving it.' },
  },
};
export default meta;
type Story = StoryObj<StepperStoryArgs>;

export const Playground: Story = {
  decorators: [
    moduleMetadata({ imports: [StepperPlayground] }),
    (story, context) => {
      // Angular's source decorator only emits when the template changes, not when its bound args change.
      useEffect(() => {
        void emitTransformCode(playgroundSource, context);
      }, [context.args]);
      return story();
    },
  ],
  args: {
    nextButtonLabel: 'Next',
    doneButtonLabel: 'Done',
    firstLabel: 'Details',
    secondLabel: 'Review',
    errorMessage: 'Enter a name before continuing',
    optional: false,
    editable: true,
  },
  parameters: {
    controls: { expanded: true },
    docs: {
      description: {
        story:
          'Change labels and step options using Controls. Show code contains the complete component with the current control values, including its imports and reactive form controls.',
      },
      source: {
        language: 'typescript',
        type: 'dynamic',
        transform: (_source: string, { args }: StoryContext<StepperStoryArgs>) =>
          Object.entries(args).reduce(
            (source, [name, value]) =>
              source.replace(
                new RegExp(`(^  readonly ${name} = input\\().*(\\);$)`, 'm'),
                (_declaration, prefix: string, suffix: string) => `${prefix}${JSON.stringify(value)}${suffix}`,
              ),
            playgroundSource,
          ),
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<app-stepper-playground [nextButtonLabel]="nextButtonLabel" [doneButtonLabel]="doneButtonLabel"
      [firstLabel]="firstLabel" [secondLabel]="secondLabel" [errorMessage]="errorMessage"
      [optional]="optional" [editable]="editable" />`,
  }),
};

// Docs imports exactly the same source file Angular compiles for the preview.
function copyableExample(component: Type<unknown>, source: string, description: string): Story {
  const metadata = reflectComponentType(component);
  if (!metadata) {
    throw new Error('A stepper example must be an Angular component.');
  }
  return {
    decorators: [moduleMetadata({ imports: [component] })],
    render: () => ({ template: `<${metadata.selector} />`, props: {} }),
    parameters: {
      controls: { disable: true },
      docs: {
        description: { story: description },
        source: { code: source, language: 'typescript', type: 'code' },
      },
    },
  };
}

export const LinearForms: Story = copyableExample(
  LinearFormsExample,
  linearFormsSource,
  'Use typed reactive forms for a linear workflow. Empty required fields prevent advancing. Complete both steps, then reopen a header to verify retained values.',
);
export const Validation: Story = copyableExample(
  ValidationExample,
  validationSource,
  'The email field starts touched so its error is visible immediately. Enter a valid address to clear the error and continue.',
);
export const CustomNavigation: Story = copyableExample(
  CustomNavigationExample,
  customNavigationSource,
  'onNext, onDone and onHeaderClick subscribers take ownership of their corresponding navigation action. Next requests confirmation; Confirm and continue calls the public stepper API. Events are attempts, including invalid attempts.',
);
export const CompletionAndReset: Story = copyableExample(
  CompletionAndResetExample,
  completionSource,
  'Complete both steps to collapse the final panel. Activate its header to reopen it, then reset. Non-nullable controls restore their initial values. Native transitions preserve mounted forms and respect reduced motion.',
);
export const StepOptions: Story = copyableExample(
  StepOptionsExample,
  stepOptionsSource,
  'Project an ng-template cdkStepLabel, allow an optional note, and prevent returning to the reference step with editable=false. The note preserves multiline text.',
);
