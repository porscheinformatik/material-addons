import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideTranslateService } from '@ngx-translate/core';

export const dataTableStoryProviders = [provideTranslateService(), provideAnimationsAsync()];
