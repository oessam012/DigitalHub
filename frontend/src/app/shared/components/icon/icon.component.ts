import { Component, input } from '@angular/core';

export type IconName = 'calendar' | 'previous' | 'next' | 'people' | 'floor';

@Component({
  selector: 'app-icon',
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.css',
})
export class IconComponent {
  readonly name = input.required<IconName>();
}
