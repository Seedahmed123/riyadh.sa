/** @format */

document.addEventListener("DOMContentLoaded", function () {
  // These functions call the SharePoint API and only work on the production server.
  // Skip them in any non-rcrc.gov.sa environment (e.g. local dev, Angular dev server).
  if (window.location.hostname.indexOf("rcrc.gov.sa") !== -1) {
    getTopMenu();
    getTopMobileMenu();
    getTopSiteMapLinks();
    getTopSiteMapLinksForFooter();
    getFooterTopMenu();
  }

  //show side nav in pajes
  var SideMenu = $("#sideNavBox");
  $(SideMenu).prependTo($(".side-Nav"));

  //check the english link for the same URL if exists
  var url = "/english" + window.location.pathname; // get the url without domain
  var queryString = window.location.href.split(window.location.pathname)[1];
  // test if the url is there
  $.ajax({
    type: "HEAD", // Only gets headers, not the whole page
    url: url,
    asyn: true,
    cache: false,
    success: function (data, textStatus, jqXHR) {
      $("#langChangeURL").attr("href", url + queryString);
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {
      $("#langChangeURL").attr("href", "/english");
    },
  });

  /*DropDown select*/
  $(document).ready(function () {
    document.querySelectorAll(".RCRCform_select li").forEach((item) => {
      item.addEventListener("click", function () {
        // Remove active class and set aria-selected to false for all items
        this.closest(".RCRCform_select .dropdown-menu")
          .querySelectorAll("li")
          .forEach((li) => {
            li.classList.remove("active");
            li.setAttribute("aria-selected", "false");
          });
        // Add active class and set aria-selected to true for the clicked item
        this.classList.add("active");
        this.setAttribute("aria-selected", "true");
        // Optional: Update button text to match selected option
        const button = this.closest(".RCRCform_select").querySelector("button");
        button.textContent = this.textContent;
        const buttonvalue =
          this.closest(".RCRCform_select").querySelector(".dropdoneValue");
        //buttonvalue.value = this.textContent;
        const buttonDCIQvalue =
          this.closest(".RCRCform_select").querySelector(".dropdoneDCIQValue");
        if (buttonDCIQvalue != null) {
          buttonDCIQvalue.value = this.querySelector("span").classList[0];
        }
      });
    });
    document.querySelectorAll(".dropdoneValue").forEach((item) => {
      if (item.value != "") {
        const button = item.closest(".RCRCform_select").querySelector("button");
        button.textContent = item.value.trim();
        var option = item
          .closest(".RCRCform_select")
          .querySelectorAll(".dropdown-menu li");
        option.forEach((li) => {
          if (li.textContent.trim() != item.value.trim()) {
            li.classList.remove("active");
            li.setAttribute("aria-selected", "false");
          } else {
            li.classList.add("active");
            li.setAttribute("aria-selected", "true");
          }
        });
      }
    });
  });
});

jQuery(document).ready(function ($) {
  scrollPage();
});
window.onresize = function () {
  scrollPage();
};

function OnSelectionChange(e) {
  var t = window.location.href.toLowerCase();
  var origin = window.location.origin.toLowerCase();
  var path = t.substring(origin.length);

  if (path.startsWith("/english")) {
    // English → Arabic (root)
    path = path.replace(/^\/english\/?/, "/");
  } else if (path.startsWith("/arabic")) {
    // Arabic → English
    path = path.replace(/^\/arabic\/?/, "/english/");
  } else {
    // Arabic is root → English
    path = "/english" + path;
  }

  // Replace multiple slashes with a single one
  path = path.replace(/\/{2,}/g, "/");

  window.location.href = origin + path;
}

//click color Blind
$(document).ready(function () {
  // 1. Persist the state from local storage on page load
  if (localStorage.getItem("colorb") === "0") {
    $("#colorBlind").addClass("active");
    //$("#ctl00_themes").prop("disabled", false);
    $("html").addClass("mode-colorBlind");
  }
  // 2. Use Event Delegation: Attach the click to the document
  // This works even if the #colorBlind link is added or replaced later.
  $(document).on("click", "#colorBlind", function (e) {
    e.preventDefault(); // Stop any browser action

    var $btn = $(this);
    var $themeLink = $("#ctl00_themes");

    if ($btn.hasClass("active")) {
      //$themeLink.prop("disabled", true);
      $("html").removeClass("mode-colorBlind");
      $btn.removeClass("active");
      localStorage.setItem("colorb", "1");
    } else {
      //$themeLink.prop("disabled", false);
      $("html").addClass("mode-colorBlind");
      $btn.addClass("active");
      localStorage.setItem("colorb", "0");
    }
  });
});
// change am --> ص and pm --> م
function DateFormatAr() {
  let str = document.getElementById("last-modifiedDate").innerHTML;
  let DateType = str.search("AM");
  var DateTypeAr = "";
  if (DateType > 0) {
    DateTypeAr = str.replace("AM", "ص");
  } else {
    DateTypeAr = str.replace("PM", "م");
  }
  document.getElementById("last-modifiedDate").innerHTML = DateTypeAr;
}
// add last Modified Date in footer
function lastModifiedDate() {
  let str = document.getElementById("last-modifiedDate").innerHTML;
  let result = str.split(" ");
  document.getElementById("FMDate").innerHTML = result[1];
}
// show scroll to top
function scrollPage() {
  $(window).scroll(function () {
    var windowH = $(window).height();
    var scrollTopV = $(window).scrollTop();
    if (scrollTopV > 200) {
      $(".scrollToTop").addClass("showScroll");
      if ($(window).width() > 960) {
        $("#topheader").addClass("scrolled");
      }
      $(".topbar").addClass("dropdown-menu");
    } else if (scrollTopV == 0) {
      $(".scrollToTop").removeClass("showScroll");
      if ($(window).width() > 960) {
        $("#topheader").removeClass("scrolled");
      }
      $(".topbar").removeClass("dropdown-menu");
    }
  });
}
//open searchBox
function openSearchBox(boxState) {
  if (boxState) {
    document.getElementById("searchBox").style.display = "none";
    document.getElementById("header-searchBTN").classList.remove("active");
  } else {
    document.getElementById("searchBox").style.display = "block";
    document.getElementById("header-searchBTN").classList.add("active");
    document.getElementById("navbarNavDropdown").classList.remove("show");
    document
      .getElementsByClassName("navbar-toggler")[0]
      .classList.add("collapsed");
  }
}
// header search
// Search submit is now handled by Angular (navigateToSearch) — legacy jQuery handlers removed.

//share page

$("#sharePage").click(function () {
  if (document.getElementById("sharePage-dropdown").style.display == "flex") {
    document.getElementById("sharePage-dropdown").style.display = "none";
  } else {
    document.getElementById("sharePage-dropdown").style.display = "flex";
  }
});
window.addEventListener("click", function (e) {
  var dropdown = document.getElementById("sharePage-dropdown");
  var trigger  = document.getElementById("sharePage");
  if (!dropdown || !trigger) return;
  if (!dropdown.contains(e.target) && !trigger.contains(e.target)) {
    // Clicked outside the box
    dropdown.style.display = "none";
  }
});

$("#sharePage-dropdown li a").click(function () {
  var pageurl = window.location.href;

  if ($(this).attr("id") == "sp-twitter") {
    window.open("https://twitter.com/intent/tweet?url=" + pageurl);
  }
  if ($(this).attr("id") == "sp-fb") {
    window.open("https://facebook.com/sharer/sharer.php?u=" + pageurl);
  }
  if ($(this).attr("id") == "sp-linkedin") {
    window.open("https://linkedin.com/sharing/share-offsite/?url=" + pageurl);
  }
  if ($(this).attr("id") == "sp-whatsapp") {
    window.open("https://wa.me/?text=" + pageurl);
  }
  return false;
});

var menuItems = 6;
function getTopMenu() {
  var html_content = "";
  $.ajax({
    type: "GET",
    contentType: "application/json",
    url: "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=LoadItemsbyview&listUrl=/Lists/TopMenu&viewName=Home",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      if (data != undefined && data.length > 0) {
        $.each(data, function (key, item) {
          // set default url
          var url = "#";

          if (item.HasSubMenu == false) {
            url = item.URL;
            html_content +=
              '<li class="nav-item"><a class="nav-link" role="button" aria-haspopup="true" aria-expanded="false" href="' +
              url +
              '">' +
              item.Title +
              "</a></li>";
          } else {
            url = item.URL;
            html_content +=
              '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle" data-toggle="dropdown" role="button" aria-haspopup="true" aria-expanded="false" href="' +
              url +
              '">' +
              item.Title +
              "</a></li>";
          }
        });
        $("#menu").html(html_content);
        //get to menu level one items count
        menuItems = $("#menu > li").length;
        // get sub menu for each level 1 item
        $("#menu > li").each(function () {
          getSubMenu($(this));
        });
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}
function getSubMenu(element) {
  var html_content = '<div class="dropdown-menuTop"><ul class="RCRCcontainer">';
  var category = encodeURI(element.text());

  $.ajax({
    type: "GET",
    contentType: "application/json",
    url:
      "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=loadSubMenu&listUrl=/Lists/SubMenu&category=" +
      category +
      "&rowLimit=10",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      menuItems = menuItems - 1;
      if (data != undefined && data.length > 0) {
        //element.addClass('sub-menu');
        $.each(data, function (key, item) {
          html_content +=
            '<li><a href="' + item.URL + '">' + item.Title + "</a></li>";
        });

        html_content += "</ul></div>";
        element.append(html_content);
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}

// Get Today Date
var GetTodayDate = function GetTodayDate(data, listName) {
  var html_content = "";
  var hijriDate = data.HijriDate.split("/");
  var gregorianDate = data.MiladiDate.split("/");

  if (data != undefined) {
    html_content =
      getDay() +
      " - " +
      hijriDate[0] +
      "  " +
      $util.getHijriMonthName(parseInt(hijriDate[1])) +
      "  " +
      hijriDate[2] +
      " | " +
      gregorianDate[0] +
      "  " +
      $util.getGregorianMonthsName(parseInt(gregorianDate[1])) +
      "  " +
      gregorianDate[2];

    $("#today").html(html_content);
  }
};
function getDay() {
  var options = { weekday: "long" };
  return new Date().toLocaleDateString(
    $util.currentLang == "ar" ? "ar-AE" : "en-US",
    options,
  );
}

function getTopMobileMenu() {
  var html_content = "";
  let count = 0;
  var collapseNo = 0;
  $.ajax({
    type: "GET",
    contentType: "application/json",
    url: "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=LoadItemsbyview&listUrl=/Lists/TopMenu&viewName=Home",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      if (data != undefined && data.length > 0) {
        $.each(data, function (key, item) {
          // set default url
          var url = "#";
          if (item.HasSubMenu == false) {
            url = item.URL;
            html_content +=
              '<li class="nav-item"><a class="nav-link" href="' +
              url +
              '"> \
                                                  <span class="additional-background ms-navedit-flyoutArrow"> \
                                                    <span class="menu-item-text">' +
              item.Title +
              "</span></span></a></li>";
          } else {
            url = "#";

            html_content +=
              '<li class="nav-item"> \
                                            <span class="mobileMenuDropDown collapsed" aria-label="Toggle navigation" data-bs-toggle="collapse" data-bs-target="#collapse' +
              collapseNo +
              '" role="button" aria-expanded="false" aria-controls="collapse' +
              collapseNo +
              '"></span > \
                                                  <span class="nav-link"><span aria-haspopup="true" class="additional-background ms-navedit-flyoutArrow  dynamic-children"> \
                                                    <span class="menu-item-text">' +
              item.Title +
              "</span></span></span></li>";
          }
          collapseNo = collapseNo + 1;
        });

        $("#mobileMenu").html(html_content);

        //get to menu level one items count
        menuItems = $("#mobileMenu > li").length;
        // get sub menu for each level 1 item
        $("#mobileMenu > li").each(function () {
          getSubMobileMenu($(this));
        });
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}

function getSubMobileMenu(element) {
  let html_content;
  var collapseDropDownNo = 0;
  html_content = '<ul aria-hidden="true" class="dropdown-menu" >';
  var category = encodeURI(element.text().trim());
  $.ajax({
    type: "GET",
    contentType: "application/json",
    url:
      "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=loadSubMenu&listUrl=/Lists/SubMenu&category=" +
      category +
      "&rowLimit=10",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      menuItems = menuItems - 1;
      if (data != undefined && data.length > 0) {
        $.each(data, function (key, item) {
          html_content +=
            '<li class="nav-item"><a class="nav-link" href="' +
            item.URL +
            '"><span class="additional-background ms-navedit-flyoutArrow"><span class="menu-item-text">' +
            item.Title +
            "</span></span></a></li>";
        });

        html_content += "</ul>";

        element.append(html_content);

        $("ul.dropdown-menu").each(function (index) {
          $(this).addClass("collapse");
          $(this).attr("id", "collapse" + collapseDropDownNo);
          collapseDropDownNo = collapseDropDownNo + 1;
        });
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}

var LoadData = function LoadData(params, successMethod, container) {
  var listUrl = "";
  var query = "";
  var i = 0;
  for (var key in params) {
    if (params.hasOwnProperty(key)) {
      query += (i == 0 ? "" : "&") + key + "=" + params[key];
      i++;
    }
    if (key.toLowerCase() === "listUrl".toLowerCase()) {
      listUrl = params[key];
    }
  }
  //var lang = $util.currentLang;
  $.ajax({
    type: "GET",
    contentType: "application/json",
    url:
      "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?" + query,
    dataType: "json",
    async: true,
    cache: true,
    success: function (data) {
      successMethod(data, listUrl, container);
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
};

function getTopSiteMapLinks() {
  var html_content = "";
  $.ajax({
    type: "GET",
    contentType: "application/json",
    url: "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=LoadItemsbyview&listUrl=/Lists/TopMenu&viewName=Home",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      if (data != undefined && data.length > 0) {
        $.each(data, function (key, item) {
          // set default url
          var url = "#";
          if (item.URL != null && item.URL != "") {
            url = item.URL;
            html_content +=
              '<li><a href="' + url + '">' + item.Title + "</a></li>";
          } else {
            url = "#";
            html_content +=
              '<li><a href="' + url + '">' + item.Title + "</a></li>";
          }
        });
        $("#sitemapLinks").html(html_content);
        //get to menu level one items count
        menuItems = $("#sitemapLinks > li").length;
        // get sub menu for each level 1 item
        $("#sitemapLinks > li").each(function () {
          getSubSiteMapLinks($(this));
        });
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}
function getSubSiteMapLinks(element) {
  var html_content = '<ul class="sitemap-sub" >';
  var category = encodeURI(element.text());

  $.ajax({
    type: "GET",
    contentType: "application/json",
    url:
      "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=loadSubMenu&listUrl=/Lists/SubMenu&category=" +
      category +
      "&rowLimit=10",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      menuItems = menuItems - 1;
      if (data != undefined && data.length > 0) {
        //element.addClass('sub-menu');
        $.each(data, function (key, item) {
          html_content +=
            '<li><a href="' + item.URL + '">' + item.Title + "</a></li>";
        });

        html_content += "</ul>";
        element.append(html_content);
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}

function getTopSiteMapLinksForFooter() {
  var html_content = "";
  $.ajax({
    type: "GET",
    contentType: "application/json",
    url: "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=LoadItemsbyview&listUrl=/Lists/FooterTopMenu&viewName=Home",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      if (data != undefined && data.length > 0) {
        $.each(data, function (key, item) {
          // set default url
          if (item.Title != "روابط ذات صلة") {
            html_content +=
              '<li><a href="' + item.url + '">' + item.Title + "</a></li>";
          }
        });
        $("#SiteMapLinksForFooter").html(html_content);
        //get to menu level one items count
        menuItems = $("#SiteMapLinksForFooter > li").length;
        // get sub menu for each level 1 item
        $("#SiteMapLinksForFooter > li").each(function () {
          getSubSiteMapLinksForFooter($(this));
        });
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}

function getSubSiteMapLinksForFooter(element) {
  var html_content = '<ul class="sitemap-sub" >';
  var category = encodeURI(element.text());

  $.ajax({
    type: "GET",
    contentType: "application/json",
    url:
      "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=loadFooterSubMenu&listUrl=FooterSubMenu&category=" +
      category +
      "&rowLimit=10",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      menuItems = menuItems - 1;
      if (data != undefined && data.length > 0) {
        //element.addClass('sub-menu');
        $.each(data, function (key, item) {
          if (item.Icon == false) {
            // Uses item.URL and item.Title
            html_content +=
              '<li><a href="' + item.URL + '">' + item.Title + "</a></li>";
          } else {
            // Uses item.URL and item.Title
            html_content +=
              '<li><a href="' +
              item.URL +
              '">' +
              item.Title +
              '<i class="hgi hgi-stroke hgi-link-square-02"></i> </a></li>';
          }
        });

        element.append(html_content);
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {},
  });
}

function getFooterTopMenu() {
  $.ajax({
    type: "GET",
    contentType: "application/json",
    url: "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=LoadItemsbyview&listUrl=/Lists/FooterTopMenu&viewName=Home",
    dataType: "json",
    async: true,
    cache: false,
    success: function (data) {
      if (data != undefined && data.length > 0) {
        const promiseArray = [];
        // Store the original main menu items to process them later in order
        const menuItems = data;

        // 1. Start fetching all submenus immediately and store their Promises
        $.each(menuItems, function (key, item) {
          // getFooterSubMenu returns a Promise that will resolve to an HTML string
          promiseArray.push(getFooterSubMenu(item.Title));
        });

        // 2. Wait for all Promises in the array to resolve
        Promise.all(promiseArray).then(function (subMenuHtmlResults) {
          // This block runs ONLY AFTER ALL submenu requests are complete.

          let html_content = "";

          // 3. Loop through the original items and use the results in the correct order
          $.each(menuItems, function (key, item) {
            // 'key' (index) matches the position in the 'subMenuHtmlResults' array
            const subMenuHtml = subMenuHtmlResults[key];

            html_content +=
              '<div class=\"sub-navLinks\">' +
              '<span class=\"footer-row-title\">' +
              item.Title +
              "</span>";
            html_content += subMenuHtml; // <-- Add the resolved HTML string here
            html_content += "</div>";
          });

          html_content += `<div class="sub-navLinks social-col">
                <div class="social">
                    <span class="footer-row-title">تطبيقات الوزارة
                    </span>
                    <div class="social-link">
                        <a href="https://play.google.com/store/apps/details?id=com.mong.mng&amp;hl" title="متجر جوجل" class="googleplay links" target="_blank " aria-label="RCRC GooglePlay Link">
                            <i class="hgi-stroke hgi-play-store"></i>
                        </a>
                        <a href="https://apps.apple.com/sa/app/%D9%88%D8%B2%D8%A7%D8%B1%D8%A9-%D8%A7%D9%84%D8%AD%D8%B1%D8%B3-%D8%A7%D9%84%D9%88%D8%B7%D9%86%D9%8A/id1459746008" title="متجر ابل" class="apple links" target="_blank " aria-label="RCRC AppleStore Link">
                            <i class="hgi-stroke hgi-apple"></i>
                        </a>
                    </div>
                </div>
                <div class="social">
                    <span class="footer-row-title">وسائل التواصل الاجتماعي
                    </span>
                    <div class="social-link">
                        <a href="https://x.com/rcrcgovsa" title="اكس" class="twitter links" target="_blank " aria-label="RCRC X Link">
                            <i class="hgi-stroke hgi-new-twitter"></i>
                        </a>
                        <a href="https://www.youtube.com/@rcrcgovsa" title="يوتيوب" class="youtube links" target="_blank" aria-label="RCRC Youtube Link">
                            <i class="hgi-stroke hgi-youtube"></i>
                        </a>
                        <a href="https://www.instagram.com/rcrcgovsa/" title="انستغرام" class="instagram links" target="_blank" aria-label="RCRC Instagram Link">
                            <i class="hgi-stroke hgi-instagram"></i>
                        </a>
                        <a href="https://www.tiktok.com/@rcrcgovsa?is_from_webapp=1&amp;sender_device=pc" title="تيكتوك" class="tiktok links" target="_blank" aria-label="RCRC Tiktok Link">
                            <i class="hgi-stroke hgi-tiktok"></i>
                        </a>
                    </div>
                </div>
                <div class="accessibility">
                    <span class="footer-row-title">أدوات الإتاحة الوصول
                    </span>
                    <div class="accessibility-tools">
                        <a class="colorBlind tools" href="#" onclick="javascript:void(0);" title="اللون الرمادي" id="colorBlind" data-theme="c-b.css" aria-label="Color Blind">
                            <i class="hgi-stroke hgi-view"></i>
                        </a>
                        <a class="SignLanguageSupport" href="https://deaf.dga.gov.sa/" id="SignLanguageSupport" target="_blank" title="دعم لغة الإشارة الحية">
                            <i class="hgi-stroke hgi-sign-language-c"></i>
                        </a>
                    </div>
                </div>
            </div>`;
          $("#footerMenu").html(html_content);
        });
      }
    },
    error: function (XMLHttpRequest, textStatus, errorThrown) {
      console.error("Error fetching top menu:", textStatus, errorThrown);
    },
  });
}

function getFooterSubMenu(category) {
  // Return the Promise object created by $.ajax
  return $.ajax({
    type: "GET",
    contentType: "application/json",
    url:
      "/_LAYOUTS/15/RCRCInternet.RCRCWebPortal/PortalWebHandler.ashx?op=LoadGetHomeFooterSubLinks&listUrl=/Lists/FooterSubMenu&category=" +
      category +
      "&rowLimit=10",
    dataType: "json",
    async: true,
    cache: false,
  })
    .then(function (data) {
      // This .then() happens after success, we transform the raw data into HTML
      var html_content = "";
      if (data != undefined && data.length > 0) {
        $.each(data, function (key, item) {
          // UN-COMMENTED AND ACTIVATED LOGIC:
          if (item.Icon == false) {
            // Uses item.URL and item.Title
            html_content += '<a href="' + item.URL + '">' + item.Title + "</a>";
          } else {
            // Uses item.URL and item.Title
            html_content +=
              '<a href="' +
              item.URL +
              '">' +
              item.Title +
              ' <i class="hgi hgi-stroke hgi-link-square-02"></i> </a>';
          }

          // The hardcoded line below has been removed/ignored:
          // html_content += '<a href="rcrc.gov.sa">rcrc</a>';
        });
      }
      // Return the final HTML string from this function
      return html_content;
    })
    .catch(function (XMLHttpRequest, textStatus, errorThrown) {
      // Handle the error if the AJAX call fails
      console.error("Error fetching submenu:", textStatus, errorThrown);
      return ""; // Return empty string on error
    });
}

// Navbar dropdown hover — add/remove .show on .nav-item.dropdown
(function ($) {
  var closeTimer = null;

  $(document)
    .on("mouseenter", ".navbarCustom .nav-item.dropdown", function () {
      clearTimeout(closeTimer);
      $(".navbarCustom .nav-item.dropdown").not(this).removeClass("show");
      $(this).addClass("show");
    })
    .on("mouseleave", ".navbarCustom .nav-item.dropdown", function () {
      var $item = $(this);
      closeTimer = setTimeout(function () {
        $item.removeClass("show");
      }, 150);
    });
})(jQuery);
