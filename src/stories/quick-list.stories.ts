import { reflectComponentType } from '@angular/core';
import type { Type } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { QuickListArrayExample } from './quick-list-examples/array.example';
import arraySource from './quick-list-examples/array.example.ts?example-source';
import { QuickListCompactExample } from './quick-list-examples/compact.example';
import compactSource from './quick-list-examples/compact.example.ts?example-source';
import { QuickListReactiveFormExample } from './quick-list-examples/reactive-form.example';
import reactiveFormSource from './quick-list-examples/reactive-form.example.ts?example-source';
import { QuickListReactiveFormCompactExample } from './quick-list-examples/reactive-form-compact.example';
import reactiveFormCompactSource from './quick-list-examples/reactive-form-compact.example.ts?example-source';
import { QuickListEmptyCompactExample } from './quick-list-examples/empty-compact.example';
import emptyCompactSource from './quick-list-examples/empty-compact.example.ts?example-source';
import { QuickListReadonlyExample } from './quick-list-examples/readonly.example';
import readonlySource from './quick-list-examples/readonly.example.ts?example-source';
import { QuickListLimitsExample } from './quick-list-examples/limits.example';
import limitsSource from './quick-list-examples/limits.example.ts?example-source';
import { QuickListActionsDisabledExample } from './quick-list-examples/actions-disabled.example';
import actionsDisabledSource from './quick-list-examples/actions-disabled.example.ts?example-source';
import { QuickListFocusExample } from './quick-list-examples/focus.example';
import focusSource from './quick-list-examples/focus.example.ts?example-source';
import { QuickListActionOffsetExample } from './quick-list-examples/action-offset.example';
import actionOffsetSource from './quick-list-examples/action-offset.example.ts?example-source';
import actionOffsetStyles from './quick-list-examples/action-offset.example.scss?example-source';

const meta = {
  title: 'Components/Quick List',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Complete consumer examples for all four Quick List variants. Show code includes the imports, projected row template, and array or reactive-form state used by each preview.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function copyableExample(component: Type<unknown>, source: string, description: string): Story {
  const metadata = reflectComponentType(component);
  if (!metadata) {
    throw new Error('A Quick List example must be an Angular component.');
  }
  return {
    decorators: [moduleMetadata({ imports: [component] })],
    render: () => ({ template: `<${metadata.selector} />`, props: {} }),
    parameters: {
      docs: {
        description: { story: description },
        source: { code: source, language: 'typescript', type: 'code' },
      },
    },
  };
}

async function expectOutlinedFields(canvas: HTMLElement): Promise<void> {
  const fields = canvas.querySelectorAll('mat-form-field');
  await expect(fields.length).toBeGreaterThan(0);
  for (const field of fields) {
    await expect(field).toHaveClass('mat-form-field-appearance-outline');
  }
}

async function expectActionAlignment(canvas: HTMLElement): Promise<void> {
  await waitFor(async () => {
    await expectOutlinedFields(canvas);
    await expect(canvas.querySelectorAll('.quick-list-row > mad-icon-button button').length).toBeGreaterThan(0);
    for (const row of canvas.querySelectorAll<HTMLElement>('.quick-list-row')) {
      for (const field of row.querySelectorAll<HTMLElement>('.mat-mdc-text-field-wrapper')) {
        const fieldBounds = field.getBoundingClientRect();
        await expect(fieldBounds.height).toBeGreaterThan(0);
        const center = fieldBounds.top + fieldBounds.height / 2;
        for (const button of row.querySelectorAll<HTMLButtonElement>(':scope > mad-icon-button button')) {
          const bounds = button.getBoundingClientRect();
          await expect(Math.abs(bounds.top + bounds.height / 2 - center)).toBeLessThanOrEqual(1);
        }
      }
    }
  });
}

function actionButton(canvas: HTMLElement, action: string, index = 0): HTMLButtonElement {
  const button = canvas.querySelectorAll<HTMLButtonElement>(`[data-cy="${action}"] button`)[index];
  if (!button) {
    throw new Error(`Missing ${action} button at index ${index}.`);
  }
  return button;
}

async function expectExplicitFormSubmission(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement);
  const form = canvasElement.querySelector('form');
  await expect(canvasElement.querySelectorAll('form')).toHaveLength(1);
  for (const input of canvasElement.querySelectorAll('input')) {
    await expect(input.form).toBe(form);
  }
  await expect(form).not.toHaveClass('ng-submitted');
  await userEvent.click(canvas.getByRole('button', { name: /^Save people$/i }));
  await expect(canvas.getByTestId('quick-list-event')).toHaveTextContent('Saved people.');
  await expect(form).toHaveClass('ng-submitted');
}

export const Array: Story = {
  ...copyableExample(
    QuickListArrayExample,
    arraySource,
    'Bind an ordinary array and a blank-item template. Quick List mutates the same array; projected ngModel fields use a unique name for each item.',
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('textbox')).toHaveLength(2);
    await expectActionAlignment(canvasElement);
    await userEvent.click(actionButton(canvasElement, 'add-item-button'));
    await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(4));
    await expect(canvas.getAllByRole('textbox')[2]).toHaveFocus();
    await expectActionAlignment(canvasElement);
    await expect(canvas.getByTestId('quick-list-event')).toHaveTextContent('Added person.');
    await userEvent.click(actionButton(canvasElement, 'delete-item-button', 1));
    await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(2));
    await expect(canvas.getByTestId('quick-list-event')).toHaveTextContent('Removed person.');
    await expectExplicitFormSubmission(canvasElement);
  },
};

export const Compact: Story = {
  ...copyableExample(
    QuickListCompactExample,
    compactSource,
    'Place add in the last row, require a last name, and bind addPossible to template-driven form validity. Keep between one and five people.',
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(actionButton(canvasElement, 'add-item-button'));
    await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(4));
    await expect(canvas.getByTestId('quick-list-event')).toHaveTextContent('Added person.');
    await expect(canvas.getAllByRole('textbox')[2]).toHaveFocus();
    await userEvent.click(canvas.getAllByRole('textbox')[3]);
    await userEvent.click(canvas.getAllByRole('textbox')[0]);
    await expect(canvas.getByText('Enter a last name.', { exact: true })).toBeVisible();
    await expectActionAlignment(canvasElement);
    await expect(actionButton(canvasElement, 'add-item-button')).toBeDisabled();
    await userEvent.type(canvas.getAllByRole('textbox')[2], 'Grace');
    await userEvent.type(canvas.getAllByRole('textbox')[3], 'Hopper');
    await waitFor(() => expect(actionButton(canvasElement, 'add-item-button')).toBeEnabled());
    await userEvent.click(actionButton(canvasElement, 'delete-item-button', 1));
    await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(2));
    await expect(canvasElement.querySelectorAll('[data-cy="delete-item-button"]')).toHaveLength(0);
    await expect(canvas.getByTestId('quick-list-event')).toHaveTextContent('Removed person.');
    await expectExplicitFormSubmission(canvasElement);
  },
};

const reactiveFormInteractions: NonNullable<Story['play']> = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.click(actionButton(canvasElement, 'add-item-button'));
  await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(4));
  await expect(canvas.getAllByRole('textbox')[2]).toHaveFocus();
  await expect(actionButton(canvasElement, 'add-item-button')).toBeDisabled();
  await expect(canvas.getByTestId('quick-list-event')).toHaveTextContent('Added a control.');
  await userEvent.click(canvas.getAllByRole('textbox')[3]);
  await userEvent.click(canvas.getAllByRole('textbox')[0]);
  await expect(canvas.getByText('Enter a last name.', { exact: true })).toBeVisible();
  await expectActionAlignment(canvasElement);
  await userEvent.type(canvas.getAllByRole('textbox')[2], 'Grace');
  await userEvent.type(canvas.getAllByRole('textbox')[3], 'Hopper');
  await waitFor(() => expect(actionButton(canvasElement, 'add-item-button')).toBeEnabled());
  await userEvent.click(actionButton(canvasElement, 'delete-item-button', 1));
  await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(2));
  await expect(canvas.getByTestId('quick-list-event')).toHaveTextContent('Removed a control.');
  await expectExplicitFormSubmission(canvasElement);
};

export const ReactiveForm: Story = {
  ...copyableExample(
    QuickListReactiveFormExample,
    reactiveFormSource,
    'Own a typed FormArray in the consumer. Handle added by pushing a new FormGroup, project that group with formGroup, and bind addition to form validity.',
  ),
  play: reactiveFormInteractions,
};

export const ReactiveFormCompact: Story = {
  ...copyableExample(
    QuickListReactiveFormCompactExample,
    reactiveFormCompactSource,
    'Use the compact selector with the same consumer-owned FormArray and control-creation handler. Row content uses a div with formGroup inside one outer form.',
  ),
  play: reactiveFormInteractions,
};

export const EmptyCompact: Story = {
  ...copyableExample(
    QuickListEmptyCompactExample,
    emptyCompactSource,
    'An empty array displays a labeled add action before the first row.',
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryAllByRole('textbox')).toHaveLength(0);
    await userEvent.click(actionButton(canvasElement, 'add-first-item-button'));
    await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(1));
    await expect(canvas.getByRole('textbox')).toHaveFocus();
    await expectActionAlignment(canvasElement);
    await userEvent.click(actionButton(canvasElement, 'delete-item-button'));
    await waitFor(() => expect(canvas.queryAllByRole('textbox')).toHaveLength(0));
    await expect(actionButton(canvasElement, 'add-first-item-button')).toBeEnabled();
  },
};

export const Readonly: Story = {
  ...copyableExample(
    QuickListReadonlyExample,
    readonlySource,
    'Hide list actions with readonly. Set native readonly on the projected inputs separately.',
  ),
  play: async ({ canvasElement }) => {
    await expectOutlinedFields(canvasElement);
    for (const input of within(canvasElement).getAllByRole('textbox')) {
      await expect(input).toHaveAttribute('readonly');
    }
    await expect(canvasElement.querySelectorAll('mad-icon-button, [data-cy="add-item-button"]')).toHaveLength(0);
  },
};

export const Limits: Story = {
  ...copyableExample(QuickListLimitsExample, limitsSource, 'Use minItems and maxItems to keep between one and two rows.'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectActionAlignment(canvasElement);
    await expect(actionButton(canvasElement, 'add-item-button')).toBeDisabled();
    await userEvent.click(actionButton(canvasElement, 'delete-item-button', 1));
    await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(1));
    await expect(canvasElement.querySelectorAll('[data-cy="delete-item-button"]')).toHaveLength(0);
    await userEvent.click(actionButton(canvasElement, 'add-item-button'));
    await waitFor(() => expect(canvas.getAllByRole('textbox')).toHaveLength(2));
    await userEvent.type(canvas.getAllByRole('textbox')[1], 'Grace Hopper');
    await expect(actionButton(canvasElement, 'add-item-button')).toBeDisabled();
  },
};

export const ActionsDisabled: Story = {
  ...copyableExample(
    QuickListActionsDisabledExample,
    actionsDisabledSource,
    'Disable addition and removal independently of the editable projected fields.',
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectOutlinedFields(canvasElement);
    await expect(actionButton(canvasElement, 'add-item-button')).toBeDisabled();
    await expect(canvasElement.querySelectorAll('[data-cy="delete-item-button"]')).toHaveLength(0);
    await userEvent.clear(canvas.getByRole('textbox'));
    await userEvent.type(canvas.getByRole('textbox'), 'Updated');
    await expect(canvas.getByRole('textbox')).toHaveValue('Updated');
    await userEvent.clear(canvas.getByRole('textbox'));
    await userEvent.type(canvas.getByRole('textbox'), 'Ada Lovelace');
  },
};

export const FocusAfterExternalAddition: Story = {
  ...copyableExample(
    QuickListFocusExample,
    focusSource,
    'Consumer-owned imports add rows with different reference-field availability. Initial rows do not autofocus; new rows focus the first usable matching descendant, including programmatically focusable controls outside the Tab order.',
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const availability = canvas.getByRole('combobox', { name: 'Reference availability' });
    const importButton = canvas.getByRole('button', { name: /Import person/i });
    await expect(canvas.getByRole('textbox', { name: 'Name' })).not.toHaveFocus();
    for (const state of [
      'disabled',
      'hidden-input',
      'hidden-container',
      'visibility-hidden',
      'disabled-fieldset',
      'inert',
      'anchor',
      'no-target',
      'available',
      'negative-tabindex',
    ]) {
      await userEvent.selectOptions(availability, state);
      await waitFor(() => expect(canvasElement.querySelectorAll('.quick-list-row')).toHaveLength(0));
      if (state === 'no-target') {
        // A pointer click need not focus a button on every browser/platform.
        importButton.focus();
        await expect(importButton).toHaveFocus();
      }
      await userEvent.click(importButton);
      await waitFor(() => expect(canvasElement.querySelectorAll('.quick-list-row')).toHaveLength(1));
      if (state === 'no-target') {
        await expect(importButton).toHaveFocus();
      } else {
        const name = state === 'available' || state === 'negative-tabindex' ? 'Reference' : 'Name';
        await expect(canvas.getByRole('textbox', { name })).toHaveFocus();
      }
    }
  },
};

export const CustomActionOffset: Story = {
  ...copyableExample(
    QuickListActionOffsetExample,
    actionOffsetSource,
    `Set the full action top offset on an individual Quick List host. The adjacent list retains the defaults, and hint/error content does not move the actions. Use this stylesheet with the component shown in Show code.\n\n**action-offset.example.scss**\n\n\`\`\`scss\n${actionOffsetStyles}\n\`\`\``,
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const custom = canvas.getByRole('textbox', { name: 'Custom name' });
    const standard = canvas.getByRole('textbox', { name: 'Standard name' });
    const customList = custom.closest<HTMLElement>('mad-quick-list');
    const standardList = standard.closest<HTMLElement>('mad-quick-list-compact');
    await expect(getComputedStyle(customList).getPropertyValue('--mad-quick-list-action-offset').trim()).toBe('6px');
    await expect(getComputedStyle(standardList).getPropertyValue('--mad-quick-list-action-offset').trim()).toBe('');
    await expectActionAlignment(canvasElement);
    const customField = custom.closest('mat-form-field').querySelector('.mat-mdc-text-field-wrapper');
    const standardField = standard.closest('mat-form-field').querySelector('.mat-mdc-text-field-wrapper');
    await expect(customField.getBoundingClientRect().height).toBe(36);
    await expect(standardField.getBoundingClientRect().height).toBe(56);
    const action = actionButton(customList, 'delete-item-button');
    const before = action.getBoundingClientRect().top - customField.getBoundingClientRect().top;
    const beforeHeight = custom.closest('mat-form-field').getBoundingClientRect().height;
    await userEvent.clear(custom);
    await userEvent.click(standard);
    await expect(
      canvas.getByText(
        "Enter the person's full name before saving this row. Use the name as it appears on their contact record so other team members can identify them.",
      ),
    ).toBeVisible();
    await waitFor(() => expect(custom.closest('mat-form-field').getBoundingClientRect().height).toBeGreaterThan(beforeHeight));
    await expectActionAlignment(canvasElement);
    await expect(action.getBoundingClientRect().top - customField.getBoundingClientRect().top).toBe(before);
    await userEvent.type(custom, 'Ada Lovelace');
    await expectActionAlignment(canvasElement);
  },
};
