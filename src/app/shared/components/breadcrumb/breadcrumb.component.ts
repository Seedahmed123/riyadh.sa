/** @format */

import { Component, input } from "@angular/core";
import { RouterLink } from "@angular/router";

export interface BreadcrumbItem {
  label: string;
  route?: any[];
}

@Component({
  selector: "app-breadcrumb",
  standalone: true,
  imports: [RouterLink],
  styles: [
    `
      #InnerBreadcrump {
        background-color: var(--colors-brand-25, #f7fdf9);
        padding-block: var(--spacing-5xl, 40px);
      }

      #InnerBreadcrump .RCRCcontainer {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
      }

      .pageTitle {
        color: var(--colors-title-Default, #111827);
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Display-smF, 30px);
        line-height: var(--Display-smL, 38px);
        font-weight: 700;
        margin-bottom: var(--spacing-none, 0);
      }

      .breadcrumb {
        display: inline;
        padding: var(--spacing-none, 0);
      }

      .breadcrumb span a {
        color: var(--colors-gray-700, #384250);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        font-weight: 400;
        line-height: var(--Text-smL, 20px);
        text-decoration: none;
      }

      .breadcrumb span a:hover {
        text-decoration: underline;
        color: var(--colors-brand-600);
      }

      .breadcrumb .navigation.active {
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        font-weight: 400;
        line-height: var(--Text-smL, 20px);
      }

      .breadcrumb svg {
        display: inline-flex;
        width: 16px;
        height: 16px;
        padding: 3.5px 5.5px;
        justify-content: center;
        align-items: center;
      }

      :host-context(html[lang="en"]) .breadcrumb svg {
        transform: scaleX(-1);
      }

      @media only screen and (max-width: 600px) {
        #InnerBreadcrump {
          padding: var(--spacing-5xl, 40px) var(--spacing-xl, 16px) !important;
        }
      }
    `,
  ],
  template: `
    <div id="InnerBreadcrump">
      <div class="RCRCcontainer">
        <span class="breadcrumb">
          @for (item of items(); track item.label; let i = $index) {
            @if (i > 0) {
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="5"
                  height="9"
                  viewBox="0 0 5 9"
                  fill="none"
                >
                  <path
                    d="M4.79648 0.902478C4.68889 0.983736 4.36773 1.22634 4.18259 1.37083C3.81178 1.66021 3.31906 2.05561 2.82779 2.48215C2.33405 2.91085 1.85319 3.36119 1.49969 3.76126C1.32244 3.96187 1.18775 4.13809 1.10008 4.28351C1.01763 4.42028 1.00049 4.50107 1.00049 4.50107C1.00049 4.50107 1.01764 4.57949 1.10008 4.71625C1.18775 4.86167 1.32243 5.03789 1.49969 5.2385C1.85318 5.63858 2.33405 6.08892 2.8278 6.51761C3.31907 6.94415 3.8118 7.33955 4.18261 7.62894C4.36776 7.77342 4.68846 8.01569 4.79605 8.09695C5.0184 8.2607 5.06635 8.57404 4.9026 8.79639C4.73884 9.01873 4.42584 9.06623 4.2035 8.90248L4.20194 8.9013C4.08923 8.81618 3.75637 8.56477 3.56739 8.41728C3.1882 8.12137 2.68093 7.71441 2.17219 7.27271C1.66594 6.83316 1.14681 6.34938 0.750305 5.90064C0.552559 5.67684 0.374748 5.44998 0.243664 5.23253C0.120854 5.02882 0 4.77089 0 4.49988C0 4.22887 0.120858 3.97095 0.243668 3.76723C0.374752 3.54979 0.552562 3.32293 0.750307 3.09913C1.14681 2.65038 1.66594 2.1666 2.17218 1.72705C2.68091 1.28535 3.18818 0.878398 3.56736 0.582479C3.75641 0.434942 4.08914 0.183626 4.20172 0.0985967L4.20314 0.0975198C4.42549 -0.0662366 4.73881 -0.018973 4.90257 0.203375C5.06632 0.425715 5.01881 0.738717 4.79648 0.902478Z"
                    fill="#9DA4AE"
                  />
                </svg>
              </span>
            }
            @if (item.route) {
              <span
                ><a [routerLink]="item.route">{{ item.label }}</a></span
              >
            } @else {
              <span class="navigation active">{{ item.label }}</span>
            }
          }
        </span>
        @if (pageTitle()) {
          <div class="breadcrumb-bottom">
            <h1 class="m-0 pageTitle">{{ pageTitle() }}</h1>
          </div>
        }
      </div>
    </div>
  `,
})
export class BreadcrumbComponent {
  items = input<BreadcrumbItem[]>([{ label: "الرئيسية", route: ["/ar"] }]);
  pageTitle = input<string>("");
}
