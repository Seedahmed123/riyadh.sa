/** @format */

// Carousel indicators are statically rendered in the HTML template — no dynamic injection needed.

/*
var splide = new Splide('.splide.Events_section', {
    type: "loop",
    perPage: 5,
    gap: "16px",
    breakpoints: {
        1280: {
            perPage: 4
        }
    },
    perMove: 0,
    pagination: !1,
    arrows: !1,
    direction: "ttb",
    height: "544px",
    autoplay: false

});
*/

document.addEventListener("DOMContentLoaded", function () {
  var el = document.querySelector(".splide.Events_section");
  if (!el) return;
  var splide = new Splide(".splide.Events_section", {
    type: "slide",
    rewind: false,
    perPage: 5,
    gap: "16px",
    breakpoints: {
      1280: { perPage: 4 },
    },
    perMove: 0,
    pagination: false,
    arrows: false,
    direction: "ttb",
    height: "544px",
    autoplay: false,
  });
  splide.mount();
});

function EventMonthAr() {
  const monthsEN = [
    " Jan",
    " Feb",
    " Mar",
    " Apr",
    " May",
    " Jun",
    " Jul",
    " Aug",
    " Sep",
    " Oct",
    " Nov",
    " Dec",
  ];
  var monthsAr = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ];
  var eventItems = document.getElementsByClassName("Event-item");
  for (item in eventItems) {
    var eventMonth = document.getElementsByClassName("Month")[item].innerHTML;
    var monthIndex = monthsEN.indexOf(eventMonth);
    document.getElementsByClassName("Month")[item].innerHTML =
      monthsAr[monthIndex];
  }
}
