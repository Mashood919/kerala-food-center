(() => {
  const whatsappNumber = "919375487543";
  const products = [
    { id: "porotta", name: "Porotta", category: "Food", price: 20 },
    { id: "puttu", name: "Puttu", category: "Food", price: 60 },
    { id: "chicken-curry", name: "Chicken Curry", category: "Food", price: 150 },
    { id: "chicken-roast", name: "Chicken Roast", category: "Food", price: 200 },
    { id: "chicken-fry", name: "Chicken Fry", category: "Food", price: 250 },
    { id: "fish-meals", name: "Fish Meals", category: "Food", price: 180 },
    { id: "fish-fry", name: "Fish Fry", category: "Food", price: null },
    { id: "fish-curry", name: "Fish Curry", category: "Food", price: 150 },
    { id: "poth-curry", name: "Poth Curry", category: "Food", price: 150 },
    { id: "poth-roast", name: "Poth Roast", category: "Food", price: 200 },
    { id: "poth-fry", name: "Poth Fry", category: "Food", price: 250 },
    { id: "egg-curry", name: "Egg Curry", category: "Food", price: 120 },
    { id: "omelet", name: "Omelet", category: "Food", price: 60 },
    { id: "half-fry", name: "Half Fry (Bullseye)", category: "Food", price: 60 },
    { id: "rice", name: "Rice", category: "Food", price: 60 },
    { id: "dal-fry", name: "Dal Fry", category: "Food", price: 140 },
    { id: "poth-biriyani", name: "Poth Biriyani", category: "Sunday specials", price: 200 },
    { id: "half-poth-biriyani", name: "Half Poth Biriyani", category: "Sunday specials", price: 120 },
    { id: "chicken-biriyani", name: "Chicken Biriyani", category: "Sunday specials", price: 180 },
    { id: "half-chicken-biriyani", name: "Half Chicken Biriyani", category: "Sunday specials", price: 100 },
  ];

  const cart = new Map();
  const catalog = document.querySelector("#order-menu");
  const billLines = document.querySelector("#bill-lines");
  const billTotal = document.querySelector("#bill-total");
  const seasonalNote = document.querySelector("#seasonal-note");
  const sendOrder = document.querySelector("#send-order");
  const billDate = document.querySelector("#bill-date");
  const unavailableSundayIds = new Set(["fish-meals", "egg-curry", "dal-fry"]);
  const sundayNotice = document.querySelector("#sunday-order-notice");
  const istWeekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
  });
  let isSunday = false;
  let initialized = false;

  function translate(key, fallback) {
    return window.siteTranslate ? window.siteTranslate(key) : fallback;
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function formatMoney(amount) {
    return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
  }

  function renderCatalog() {
    catalog.replaceChildren();
    const availableProducts = products.filter(
      (product) => isSunday
        ? !unavailableSundayIds.has(product.id)
        : product.category !== "Sunday specials",
    );
    const groups = [...new Set(availableProducts.map((product) => product.category))]
      .sort((left, right) => Number(right === "Sunday specials") - Number(left === "Sunday specials"));

    for (const category of groups) {
      const isSundaySpecial = category === "Sunday specials";
      const section = createElement(
        "section",
        isSundaySpecial ? "order-category sunday-order-category" : "order-category",
      );
      const heading = createElement(
        "h3",
        "order-category-title",
        isSundaySpecial ? "Sunday Biriyani Specials" : category,
      );
      if (isSundaySpecial) {
        section.append(heading, createElement("p", "category-note", translate("sundayOnly", "Only Sunday")));
      } else {
        section.append(heading);
      }

      const list = createElement("div", "order-product-list");
      for (const product of availableProducts.filter((item) => item.category === category)) {
        const row = createElement("article", "order-product");
        const description = createElement("div", "product-description");
        description.append(
          createElement("h4", "", product.name),
          createElement(
            "p",
            product.price === null ? "product-price seasonal-price" : "product-price",
            product.price === null ? "Seasonal rate · confirm by phone" : formatMoney(product.price),
          ),
        );

        const addLabel = translate("add", "Add");
        const addButton = createElement("button", "add-item", addLabel);
        addButton.type = "button";
        addButton.dataset.addItem = product.id;
        addButton.setAttribute("aria-label", `${addLabel} ${product.name} to bill`);
        row.append(description, addButton);
        list.append(row);
      }
      section.append(list);
      catalog.append(section);
    }
  }

  function makeQuantityButton(label, action, id) {
    const button = createElement("button", "quantity-button", label);
    button.type = "button";
    button.dataset.cartAction = action;
    button.dataset.productId = id;
    button.setAttribute("aria-label", `${action === "increase" ? "Increase" : "Decrease"} quantity`);
    return button;
  }

  function renderBill() {
    const selected = products.filter((product) => cart.has(product.id));
    billLines.replaceChildren();

    if (selected.length === 0) {
      billLines.append(createElement(
        "p",
        "empty-bill",
        translate("emptyBill", "Your bill is empty. Add items from the menu."),
      ));
      billTotal.textContent = formatMoney(0);
      seasonalNote.hidden = true;
      sendOrder.removeAttribute("href");
      sendOrder.setAttribute("aria-disabled", "true");
      return;
    }

    let subtotal = 0;
    let hasSeasonalPrice = false;
    for (const product of selected) {
      const quantity = cart.get(product.id);
      const line = createElement("div", "bill-line");
      const details = createElement("div", "bill-line-details");
      const priceText = product.price === null
        ? "Seasonal rate to confirm"
        : `${formatMoney(product.price)} × ${quantity} = ${formatMoney(product.price * quantity)}`;
      details.append(
        createElement("strong", "", product.name),
        createElement("small", "", priceText),
      );

      const quantityControls = createElement("div", "quantity-controls");
      quantityControls.append(
        makeQuantityButton("−", "decrease", product.id),
        createElement("span", "quantity-value", String(quantity)),
        makeQuantityButton("+", "increase", product.id),
      );
      line.append(details, quantityControls);
      billLines.append(line);

      if (product.price === null) hasSeasonalPrice = true;
      else subtotal += product.price * quantity;
    }

    billTotal.textContent = formatMoney(subtotal);
    seasonalNote.hidden = !hasSeasonalPrice;
    const messageLines = selected.map((product) => {
      const quantity = cart.get(product.id);
      return product.price === null
        ? `${product.name} × ${quantity} — seasonal rate to confirm`
        : `${product.name} × ${quantity} — ${formatMoney(product.price * quantity)}`;
    });
    const totalLine = hasSeasonalPrice
      ? `Subtotal for priced items: ${formatMoney(subtotal)} (Fish Fry price to confirm)`
      : `Subtotal: ${formatMoney(subtotal)}`;
    const message = [
      "Hello Kerala Food Center, please confirm this order:",
      ...messageLines,
      totalLine,
      "After sending this order, I will call +91 9328202717 to confirm. For large orders, I will call the restaurant directly.",
    ].join("\n");
    sendOrder.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    sendOrder.setAttribute("aria-disabled", "false");
  }

  catalog.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-item]");
    if (!button) return;
    const productId = button.dataset.addItem;
    cart.set(productId, (cart.get(productId) || 0) + 1);
    renderBill();
  });

  billLines.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const productId = button.dataset.productId;
    const quantity = cart.get(productId) || 0;
    if (button.dataset.cartAction === "increase") cart.set(productId, quantity + 1);
    else if (quantity <= 1) cart.delete(productId);
    else cart.set(productId, quantity - 1);
    renderBill();
  });

  function refreshSundayAvailability() {
    const sundayNow = istWeekday.format(new Date()) === "Sun";
    if (!initialized || sundayNow !== isSunday) {
      isSunday = sundayNow;
      initialized = true;
      products.forEach((product) => {
        const unavailable = isSunday
          ? unavailableSundayIds.has(product.id)
          : product.category === "Sunday specials";
        if (unavailable) cart.delete(product.id);
      });
      renderCatalog();
      renderBill();
    }
    if (sundayNotice) sundayNotice.hidden = !isSunday;
  }

  refreshSundayAvailability();
  window.setInterval(refreshSundayAvailability, 60_000);
  window.addEventListener("focus", refreshSundayAvailability);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshSundayAvailability();
  });
  document.addEventListener("languagechange", () => {
    renderCatalog();
    renderBill();
  });

  billDate.textContent = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
})();
