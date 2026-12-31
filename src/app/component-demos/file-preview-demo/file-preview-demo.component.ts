import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { Example } from '../../components/example-viewer/example.class';
import { FilePreviewBasicComponent } from '../../example-components/file-preview-basic/file-preview-basic.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { FilePreviewDemoApiSpecComponent } from './file-preview-demo-api-spec/file-preview-demo-api-spec.component';

@Component({
  selector: 'app-file-preview-demo',
  templateUrl: './file-preview-demo.component.html',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    FilePreviewDemoApiSpecComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class FilePreviewDemoComponent {
  protected readonly filePreviewBasicExample = new Example(FilePreviewBasicComponent, 'file-preview-basic', 'File Preview');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { FilePreviewComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-file-preview>', copyTitle: 'Copy selector' },
  ];

  protected readonly pdfWorkerConfig = `{
  "glob": "pdf.worker.min.mjs",
  "input": "node_modules/pdfjs-dist/build",
  "output": "/assets"
}`;
}
