/**
 * Shared HugeIcons barrel
 *
 * Re-exports HugeiconsIconComponent + every icon used in this app.
 * Substitutes are noted where the exact CSS-font icon has no free equivalent.
 *
 * Usage in a component:
 *
 *   import { HugeiconsIconComponent, ArrowLeft01Icon } from '../../shared/icons';
 *
 *   @Component({
 *     imports: [HugeiconsIconComponent],
 *     template: `<hugeicons-icon [icon]="ArrowLeft01Icon" [size]="20" />`
 *   })
 *   export class MyComponent {
 *     readonly ArrowLeft01Icon = ArrowLeft01Icon;
 *   }
 */

export { HugeiconsIconComponent } from '@hugeicons/angular';

export {
  // ── Navigation ──────────────────────────────────────────────────────
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  ArrowExpandDiagonalIcon,   // replaces hgi-expand-05

  // ── Actions ─────────────────────────────────────────────────────────
  Add01Icon,
  Cancel01Icon,
  Search01Icon,
  Share01Icon,
  Share08Icon,
  TelegramIcon,              // replaces hgi-send-01 (paper-plane send)
  PrinterIcon,
  ExpandIcon,

  // ── UI / Status ──────────────────────────────────────────────────────
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  Tick02Icon,                // plain checkmark (no circle)
  CookieIcon,
  InformationCircleIcon,
  Loading02Icon,
  Menu01Icon,
  TranslationIcon,
  ViewIcon,
  EyeIcon,

  // ── Content & Media ──────────────────────────────────────────────────
  Image01Icon,
  Image02Icon,
  ImageNotFound01Icon,
  File02Icon,
  FileNotFoundIcon,
  NewsIcon,
  Pen01Icon,
  QuillWrite01Icon,
  ListViewIcon,
  Tag01Icon,
  TaskDone01Icon,
  PlayIcon,

  // ── Charts / Analytics ───────────────────────────────────────────────
  Analytics01Icon,
  ChartBarLineIcon,
  PieChart01Icon,            // replaces hgi-chart-donut

  // ── Calendar / Time ──────────────────────────────────────────────────
  Calendar03Icon,
  Clock01Icon,
  TimeQuarterIcon,

  // ── Communication ────────────────────────────────────────────────────
  Mail01Icon,
  CallIcon,
  TelephoneIcon,             // replaces hgi-fax-01
  Comment01Icon,
  CommentBlockIcon,          // replaces hgi-comment-off
  ContactBookIcon,
  Message01Icon,             // SMS / message

  // ── Sort / Filter ─────────────────────────────────────────────────────
  SortByDown01Icon,
  SortByUp01Icon,
  FilterHorizontalIcon,

  // ── Copy / Files ─────────────────────────────────────────────────────
  Copy01Icon,
  FileUploadIcon,
  CloudUploadIcon,

  // ── Location / Map ───────────────────────────────────────────────────
  Location01Icon,
  MapPinIcon,                // replaces hgi-map-01
  MapPinpoint01Icon,
  MapsLocation01Icon,
  Route02Icon,
  EarthIcon,
  Globe02Icon,
  InternetIcon,

  // ── User / Auth ──────────────────────────────────────────────────────
  UserIcon,
  UserCircleIcon,
  UserGroupIcon,
  UserLock01Icon,
  SquareLockPasswordIcon,
  FavouriteIcon,
  StarIcon,
  StarHalfIcon,              // replaces hgi-star-fill

  // ── Links & Social ───────────────────────────────────────────────────
  Link04Icon,
  LinkSquare02Icon,
  Facebook02Icon,
  Instagram as InstagramIcon,
  Linkedin02Icon,
  SnapchatIcon,
  TiktokIcon,
  TwitterIcon,
  NewTwitterIcon,
  WhatsappIcon,
  YoutubeIcon,
  AppleIcon,
  PlayStoreIcon,

  // ── Buildings / Projects ─────────────────────────────────────────────
  Building02Icon,
  Building03Icon,
  Building04Icon,
  Briefcase01Icon,
  MoneyBag02Icon,

  // ── Misc ─────────────────────────────────────────────────────────────
  SignLanguageCIcon,
  Rotate360Icon,             // replaces hgi-view-360

  // ── Home page (new design): featured icons of the two guide sections ─
  Camera02Icon,
  Bus01Icon,
  BedDoubleIcon,
  LocationStar02Icon,
  ShoppingBag03Icon,
  Coffee02Icon,
  Briefcase03Icon,
  BookEditIcon,
  HealtcareIcon,             // spelled this way in the icon library
  Building06Icon,
  Wifi02Icon,
} from '@hugeicons/core-free-icons';
