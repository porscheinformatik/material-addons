import { MatButtonModule } from '@angular/material/button';
import { ThrottleClickDirective } from '@porscheinformatik/material-addons';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

interface ThrottleClickStoryArgs {
  throttleTime: number;
}

const playgroundTemplate = `<div class="flex flex-wrap items-center gap-3">
  @for (duration of [throttleTime]; track duration) {
    <button mat-stroked-button type="button" madThrottleClick [throttleTime]="duration" (throttleClick)="count = count + 1">
      Click repeatedly
    </button>
  }
  <output>Accepted clicks: {{ count }}</output>
</div>`;

const meta = {
  title: 'Directives/Throttle Click',
  decorators: [moduleMetadata({ imports: [MatButtonModule, ThrottleClickDirective] })],
  parameters: { layout: 'padded', controls: { expanded: true } },
  tags: ['autodocs'],
  args: { throttleTime: 300 },
  argTypes: {
    throttleTime: {
      control: { type: 'number', min: 0, step: 100 },
      description: 'Throttle window in milliseconds. Changing this control recreates the button with the new duration.',
    },
  },
  render: ({ throttleTime }) => ({
    props: { throttleTime, count: 0 },
    template: playgroundTemplate,
  }),
} satisfies Meta<ThrottleClickStoryArgs>;

export default meta;

type Story = StoryObj<ThrottleClickStoryArgs>;

export const Playground: Story = {
  parameters: { docs: { source: { code: playgroundTemplate, language: 'html', type: 'code' } } },
};

export const OneSecondWindow: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { count: 0 },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <button mat-stroked-button type="button" madThrottleClick [throttleTime]="1000" (throttleClick)="count = count + 1">
          Click repeatedly
        </button>
        <output>Accepted clicks: {{ count }}</output>
      </div>
    `,
  }),
};
