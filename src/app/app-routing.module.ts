import { NgModule } from '@angular/core';
import { RouterModule, Routes, TitleStrategy } from '@angular/router';
import { IntroComponent } from './intro/intro.component';
import { HomeComponent } from './home/home.component';
import { ReadOnlyDemoComponent } from './component-demos/read-only-demo/read-only-demo.component';
import { InternationalizationComponent } from './internationalization/internationalization.component';
import { ToolbarDemoComponent } from './component-demos/toolbar-demo/toolbar-demo.component';
import { ActionButtonDemoComponent } from './component-demos/action-button-demo/action-button-demo.component';
import { NumericFieldDemoComponent } from './component-demos/numeric-field-demo/numeric-field-demo.component';
import { CardDemoComponent } from './component-demos/card-demo/card-demo.component';
import { QuickListDemoComponent } from './component-demos/quick-list-demo/quick-list-demo.component';
import { MadButtonsDemoComponent } from './component-demos/mad-buttons-demo/mad-buttons-demo.component';
import { ThrottleClickDemoComponent } from './component-demos/throttle-click-demo/throttle-click-demo.component';
import { StepperDemoComponent } from './component-demos/stepper-demo/stepper-demo.component';
import { BasePageLayoutComponent } from './component-demos/page-layouts/base-page-layout/base-page-layout.component';
import { FlowbarPageLayoutComponent } from './component-demos/page-layouts/flowbar-page-layout/flowbar-page-layout.component';
import { SidebarPageLayoutComponent } from './component-demos/page-layouts/sidebar-page-layout/sidebar-page-layout.component';
import { ExampleComponentsLayoutComponent } from './example-components-layout/example-components-layout.component';
import { DataTableDemoComponent } from './component-demos/data-table-demo/data-table-demo.component';
import { UploadDemoComponent } from './component-demos/upload-demo/upload-demo.component';
import { NewsComponent } from './news/news.component';
import { AlertDemoComponent } from './component-demos/alert-demo/alert-demo.component';
import { ColorsDemoComponent } from './component-demos/color-palette-demo/color-palette-demo.component';
import { CarouselDemoComponent } from './component-demos/carousel-demo/carousel-demo.component';
import { TileDemoComponent } from './component-demos/tile-demo/tile-demo.component';
import { BreadcrumbDemoComponent } from './component-demos/breadcrumb-demo/breadcrumb-demo.component';
import { FilePreviewDemoComponent } from './component-demos/file-preview-demo/file-preview-demo.component';
import { DemoShellComponent } from './components/demo-shell/demo-shell.component';
import { DemoTitleStrategy, translatedTitle } from './services/demo-title.strategy';

const routes: Routes = [
  {
    path: '',
    component: DemoShellComponent,
    children: [
      {
        path: '',
        component: HomeComponent,
        pathMatch: 'full',
        title: translatedTitle('appTitle'),
      },
      {
        path: 'documentation',
        component: ExampleComponentsLayoutComponent,
        children: [
          {
            path: '',
            redirectTo: 'intro',
            pathMatch: 'full',
          },
          {
            path: 'intro',
            component: IntroComponent,
            pathMatch: 'full',
            title: translatedTitle('intro.title'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'internationalization',
            component: InternationalizationComponent,
            pathMatch: 'full',
            title: translatedTitle('internationalization.title'),
          },
          {
            path: 'readonly',
            component: ReadOnlyDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.readonly'),
          },
          {
            path: 'numeric-field',
            component: NumericFieldDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.numeric-field'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'toolbar',
            component: ToolbarDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.toolbar'),
          },
          {
            path: 'action-button',
            component: ActionButtonDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.action-button'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'card',
            component: CardDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.card'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'carousel',
            component: CarouselDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.carousel'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'quick-list',
            component: QuickListDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.quick-list'),
          },
          {
            path: 'alert',
            component: AlertDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.alert'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'tile',
            component: TileDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.tile'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'breadcrumb',
            component: BreadcrumbDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.breadcrumb'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'mad-buttons',
            component: MadButtonsDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.buttons'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'data-table',
            component: DataTableDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.data-table'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'stepper',
            component: StepperDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.stepper'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'upload',
            component: UploadDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.upload'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'file-preview',
            component: FilePreviewDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('components.demos.file-preview'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'throttle-click',
            component: ThrottleClickDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('directives.demos.throttle-click'),
            data: { pageOwnsTitle: true },
          },
          {
            path: 'base-page-layout',
            component: BasePageLayoutComponent,
            pathMatch: 'full',
            title: translatedTitle('layouts.demos.base-page-layout'),
          },
          {
            path: 'flowbar-page-layout',
            component: FlowbarPageLayoutComponent,
            pathMatch: 'full',
            title: translatedTitle('layouts.demos.flowbar-page-layout'),
          },
          {
            path: 'sidebar-page-layout',
            component: SidebarPageLayoutComponent,
            pathMatch: 'full',
            title: translatedTitle('layouts.demos.sidebar-page-layout'),
          },
          {
            path: 'colors',
            component: ColorsDemoComponent,
            pathMatch: 'full',
            title: translatedTitle('layouts.demos.colors'),
          },
        ],
      },
      {
        path: 'news',
        component: NewsComponent,
        title: translatedTitle('header.navigation.news'),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule],
  providers: [{ provide: TitleStrategy, useExisting: DemoTitleStrategy }],
})
export class AppRoutingModule {}
