import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { Example } from '../../components/example-viewer/example.class';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { TileDemoApiSpecComponent } from './tile-demo-api-spec/tile-demo-api-spec.component';
import { TilesComponent } from '../../example-components/tiles/tiles.component';

@Component({
  selector: 'app-tile-demo',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TileDemoApiSpecComponent,
    TranslatePipe,
  ],
  templateUrl: './tile-demo.component.html',
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class TileDemoComponent {
  protected readonly tilesComponent = new Example(TilesComponent, 'tiles', 'Tiles');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { TileComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-tile label="Tile label" />', copyTitle: 'Copy selector' },
  ];
}
