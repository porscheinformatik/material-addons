import { Component, VERSION as AngularVersion } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { VERSION as MaterialVersion } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { VERSION as AddonsVersion } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [MatButtonModule, MatIconModule, TranslatePipe],
})
export class HomeComponent {
  readonly angularVersion = AngularVersion.full;
  readonly materialVersion = MaterialVersion.full;
  readonly addonsVersion = AddonsVersion;
}
