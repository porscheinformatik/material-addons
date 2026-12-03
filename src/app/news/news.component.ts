import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ExampleHeaderComponent } from '../components/example-header/example-header.component';
import { ContentPanelModule } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-news',
  templateUrl: './news.component.html',
  styleUrl: './news.component.scss',
  imports: [ContentPanelModule, ExampleHeaderComponent, TranslatePipe],
})
export class NewsComponent {}
