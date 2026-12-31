export interface NavigationEntry {
  name: string;
  i18n: string;
  matIcon: string;
  fontSet?: string;
  route?: string;
  roles?: string[];
  children?: NavigationEntry[];
  showChildren?: boolean;
}
