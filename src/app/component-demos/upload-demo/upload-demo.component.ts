import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { Example } from '../../components/example-viewer/example.class';
import { UploadFileComponent } from '../../example-components/upload-file/upload-file.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { UploadDemoApiSpecComponent } from './upload-demo-api-spec/upload-demo-api-spec.component';

@Component({
  selector: 'app-upload-demo',
  templateUrl: './upload-demo.component.html',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
    UploadDemoApiSpecComponent,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class UploadDemoComponent {
  protected readonly uploadComponent = new Example(UploadFileComponent, 'upload-file', 'File Upload');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { FileUploadComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-file-upload>', copyTitle: 'Copy selector' },
  ];
}
