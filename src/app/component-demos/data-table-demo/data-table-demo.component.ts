import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { Example } from '../../components/example-viewer/example.class';
import { DataTableBasicComponent } from '../../example-components/data-table-basic/data-table-basic.component';
import { DataTableCustomColumnsComponent } from '../../example-components/data-table-custom-columns/data-table-custom-columns.component';
import { DataTableBatchModeComponent } from '../../example-components/data-table-batch-mode/data-table-batch-mode.component';
import { DataTableAsyncComponent } from '../../example-components/data-table-async/data-table-async.component';
import { DataTableSingleComponent } from '../../example-components/data-table-single/data-table-single.component';
import { DataTableIdGeneratorComponent } from '../../example-components/data-table-id-generator/data-table-id-generator.component';
import { DataTableColumnConfigurationComponent } from '../../example-components/data-table-column-configuration/data-table-column-configuration.component';
import { DataTableParentHeightComponent } from '../../example-components/data-table-parent-height/data-table-parent-height.component';
import { DataTableChildRowsComponent } from '../../example-components/data-table-child-rows/data-table-child-rows.component';
import { DataTableColumnFilterComponent } from '../../example-components/data-table-column-filter/data-table-column-filter.component';
import { DataTableCellTemplatesComponent } from '../../example-components/data-table-cell-templates/data-table-cell-templates.component';
import { DataTableExpandableTemplateComponent } from '../../example-components/data-table-expandable-template/data-table-expandable-template.component';
import { DataTableStatefulComponent } from '../../example-components/data-table-stateful/data-table-stateful.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { DataTableDemoApiSpecComponent } from './data-table-demo-api-spec/data-table-demo-api-spec.component';

@Component({
  selector: 'app-data-table-demo',
  templateUrl: './data-table-demo.component.html',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    DataTableDemoApiSpecComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class DataTableDemoComponent {
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly basicDataTable = new Example(DataTableBasicComponent, 'data-table-basic', 'Standard table with no actions');
  protected readonly transformerDataTable = new Example(
    DataTableCustomColumnsComponent,
    'data-table-custom-columns',
    'Table with transformed data',
  );
  protected readonly singleModeTable = new Example(DataTableSingleComponent, 'data-table-single', 'Single mode');
  protected readonly batchModeTable = new Example(DataTableBatchModeComponent, 'data-table-batch-mode', 'Batch mode');
  protected readonly asyncDataTable = new Example(DataTableAsyncComponent, 'data-table-async', 'Asynchronous (paged) loading');
  protected readonly idGeneratorDataTable = new Example(
    DataTableIdGeneratorComponent,
    'data-table-id-generator',
    'Return IDs instead of rows',
  );
  protected readonly childRowsDataTable = new Example(DataTableChildRowsComponent, 'data-table-child-rows', 'Child rows');
  protected readonly columnConfigurationDataTable = new Example(
    DataTableColumnConfigurationComponent,
    'data-table-column-configuration',
    'Custom column configuration',
  );
  protected readonly parentHeightDataTable = new Example(
    DataTableParentHeightComponent,
    'data-table-parent-height',
    'Use full height of the tables parent',
  );
  protected readonly columnFilterDataTable = new Example(
    DataTableColumnFilterComponent,
    'data-table-column-filter',
    'Table with column based filtering',
  );
  protected readonly statefulDataTable = new Example(DataTableStatefulComponent, 'data-table-stateful', 'Stateful table');
  protected readonly cellTemplatesDataTable = new Example(
    DataTableCellTemplatesComponent,
    'data-table-cell-templates',
    'Table using cell templates',
  );
  protected readonly expandableTemplateDataTable = new Example(
    DataTableExpandableTemplateComponent,
    'data-table-expandable-template',
    'Table using an expandable template',
  );
  protected readonly usageSnippets = [
    { code: "import { DataTableComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-data-table>', copyTitle: 'Copy selector' },
  ];
}
