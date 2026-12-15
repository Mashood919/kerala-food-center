(() => {
  const phoneNumber = "+919328202717";
  const bookingLinks = document.querySelectorAll(".booking-link");
  const status = document.querySelector("[data-opening-status]");
  const istClock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  function getIndiaMinutes() {
    const parts = istClock.formatToParts(new Date());
    const hour = Number(parts.find((part) => part.type === "hour").value);
    const minute = Number(parts.find((part) => part.type === "minute").value);
    return hour * 60 + minute;
  }

  function updateBookingAvailability() {
    const minutes = getIndiaMinutes();
    let isOpen = false;
    let statusText;
    let closedLabel;

    if (minutes >= 750 && minutes < 900) {
      isOpen = true;
      statusText = "Open now · Lunch service closes at 3:00 PM.";
    } else if (minutes >= 1170 && minutes < 1320) {
      isOpen = true;
      statusText = "Open now · Dinner service closes at 10:00 PM.";
    } else if (minutes >= 900 && minutes < 1170) {
      statusText = "Closed for the afternoon · Reopens at 7:30 PM and closes at 10:00 PM.";
      closedLabel = "Opens at 7:30 PM";
    } else if (minutes >= 1320) {
      statusText = "Closed for today · Opens tomorrow at 12:30 PM.";
      closedLabel = "Opens 12:30 PM tomorrow";
    } else if (minutes >= 600) {
      statusText = "Opening soon · Opens at 12:30 PM and closes at 3:00 PM.";
      closedLabel = "Opening soon · 12:30 PM";
    } else {
      statusText = "Closed now · Opens today at 12:30 PM.";
      closedLabel = "Opens today at 12:30 PM";
    }

    if (status) {
      status.textContent = statusText;
      status.dataset.state = isOpen ? "open" : "closed";
    }

    bookingLinks.forEach((link) => {
      const label = link.querySelector("[data-booking-label]");
      if (isOpen) {
        link.href = `tel:${phoneNumber}`;
        link.removeAttribute("aria-disabled");
        if (label) {
          label.textContent = link.dataset.openLabel
            || (link.classList.contains("nav-call") || link.classList.contains("footer-phone")
              ? "+91 9328202717"
              : "Call to book food");
        }
      } else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        if (label) label.textContent = closedLabel;
      }
    });
  }

  updateBookingAvailability();
  window.addEventListener("focus", updateBookingAvailability);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateBookingAvailability();
  });

  function scheduleMinuteRefresh() {
    const delay = 60_000 - (Date.now() % 60_000);
    window.setTimeout(() => {
      updateBookingAvailability();
      scheduleMinuteRefresh();
    }, delay);
  }

  scheduleMinuteRefresh();
})();
