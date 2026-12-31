import { ChangeDetectorRef, Component, Input, inject, input, signal } from '@angular/core';
import { ComponentPortal, PortalModule } from '@angular/cdk/portal';
import { HttpClient } from '@angular/common/http';
import { Example } from './example.class';
import { ButtonModule } from '@porscheinformatik/material-addons';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';

import { ClipboardModule } from '@angular/cdk/clipboard';
import { Highlight } from 'ngx-highlightjs';

@Component({
  selector: 'example-viewer',
  imports: [ButtonModule, MatButtonModule, MatTooltipModule, MatIconModule, MatTabsModule, PortalModule, ClipboardModule, Highlight],
  templateUrl: './example-viewer.component.html',
  styleUrls: ['./example-viewer.component.scss'],
  host: { '[class]': "documentationLayout() ? '!py-0' : ''" },
})
export class ExampleViewerComponent {
  readonly documentationLayout = input(false);
  protected selectedPortal: ComponentPortal<unknown>;
  protected readonly showSource = signal(false);
  protected readonly tabNames = ['html', 'ts', 'scss'];
  private givenExample: Example;
  private readonly exampleBaseURL = 'app/example-components';
  private readonly http = inject(HttpClient);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  @Input()
  get example(): Example {
    return this.givenExample;
  }

  set example(example) {
    this.givenExample = example;
    this.selectedPortal = new ComponentPortal(this.givenExample.component);
    for (const tabName of this.tabNames) {
      this.fetchDocument(`${this.exampleBaseURL}/${this.givenExample.url}/${this.givenExample.url}.component.${tabName}`, tabName);
    }
  }

  protected toggleSourceView(): void {
    this.showSource.update((visible) => !visible);
  }

  private fetchDocument(url: string, ending: string): void {
    this.http.get(url, { responseType: 'text' }).subscribe(
      (document) => {
        this.givenExample.setFile(document, ending);
        this.changeDetectorRef.markForCheck();
      },
      (error) => {
        console.error(error);
        this.givenExample.setFile(`/** No ${ending.toUpperCase()} for this example */`, ending);
        this.changeDetectorRef.markForCheck();
      },
    );
  }
}
