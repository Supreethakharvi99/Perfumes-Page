document.addEventListener("DOMContentLoaded", () => {
  const images = [
    "assests/products/main.png", 
    "assests/products/thumb1.jpg", 
    "assests/products/thumb2.jpg", 
    "assests/products/thumb3.jpg", 
    "assests/products/thumb4.jpg",
    
  ];

  let currentIndex = 0;
  const mainImage = document.getElementById("mainImage");
  const thumbsContainer = document.getElementById("thumbs");
  const galleryDots = document.getElementById("galleryDots");

  const nextBtn = document.getElementById("nextBtn");
  const prevBtn = document.getElementById("prevBtn");

  function log(...args) {
    if (window.console) console.log(...args);
  }

  function preload(src, onLoad, onError) {
    const img = new Image();
    img.onload = () => onLoad && onLoad(img);
    img.onerror = () => onError && onError(src);
    img.src = src;
  }

  if (!mainImage) {
    log(
      'ERROR: #mainImage element not found. Please ensure <img id="mainImage"> exists in HTML.'
    );
  }

  if (!nextBtn) log("Note: #nextBtn not found — next arrow will not work.");
  if (!prevBtn) log("Note: #prevBtn not found — prev arrow will not work.");

  
  function ensureThumbs() {
    if (!thumbsContainer) return;
    const existing = thumbsContainer.querySelectorAll(".thumb");
    if (existing.length === 0) {
      log(
        "No .thumb elements found — auto-building thumbnails from images array."
      );
      thumbsContainer.innerHTML = ""; 
      images.forEach((src, i) => {
        const t = document.createElement("button");
        t.className = "thumb";
        t.type = "button";
        t.dataset.index = i;
        t.setAttribute("aria-label", `Thumbnail ${i + 1}`);
        const im = document.createElement("img");
        im.src = src;
        im.alt = `Thumb ${i + 1}`;
        im.loading = "lazy";
        im.style.width = "56px";
        im.style.height = "56px";
        im.style.objectFit = "cover";
        im.style.borderRadius = "6px";
        t.appendChild(im);
        thumbsContainer.appendChild(t);
      });
    }
  }

  function buildDots() {
    if (!galleryDots) return;
    galleryDots.innerHTML = "";
    const totalDots = 4;
    for (let i = 0; i < totalDots; i++) {
      const btn = document.createElement("button");
      btn.className = "dot";
      btn.setAttribute("aria-label", `Go to image ${i + 1}`);
      btn.addEventListener("click", () => setIndex(i));
      galleryDots.appendChild(btn);
    }
  }

  function updateDots() {
    if (!galleryDots) return;
    const dots = galleryDots.querySelectorAll(".dot");
    dots.forEach((d, i) => {
      d.classList.toggle(
        "active",
        currentIndex === i && currentIndex < dots.length
      );
    });
  }

 function thumbElsInit() {
    if (!thumbsContainer) return;
    const thumbs = thumbsContainer.querySelectorAll(".thumb");
    thumbs.forEach((el) => {
      el.addEventListener("click", (e) => {
        const di =
          el.dataset && el.dataset.index
            ? parseInt(el.dataset.index, 10)
            : Array.from(thumbs).indexOf(el);
        if (isNaN(di)) return;
        setIndex(di);
      });
    });
  }

  function updateThumbs() {
    if (!thumbsContainer) return;
    const thumbEls = thumbsContainer.querySelectorAll(".thumb");
    thumbEls.forEach((t, i) => {
      t.classList.toggle("active", i === currentIndex);
    });
  }

  function scrollActiveThumbIntoView() {
    if (!thumbsContainer) return;
    const thumbEls = thumbsContainer.querySelectorAll(".thumb");
    const active = thumbEls[currentIndex];
    if (!active) return;
    try {
      active.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    } catch (err) {
      active.scrollIntoView();
    }
  }

  function setIndex(idx) {
    if (!images || images.length === 0) {
      log("No images defined in the images array.");
      return;
    }

    if (idx < 0) idx = images.length - 1;
    if (idx >= images.length) idx = 0;
    currentIndex = idx;

    const src = images[currentIndex] || images[0];

    if (mainImage) {
      preload(
        src,
        (img) => {
          mainImage.src = img.src;
          mainImage.dataset.loaded = "true";
        },
        (failedSrc) => {
          log("Failed to load image:", failedSrc);
          mainImage.src = ""; 
          mainImage.alt = "Image failed to load";
          
        }
      );
    } else {
      log("Main image element missing — cannot set src:", src);
    }

    updateThumbs();
    updateDots();
    scrollActiveThumbIntoView();
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", (e) => {
      e.preventDefault();
      setIndex(currentIndex + 1);
    });
  }
  if (prevBtn) {
    prevBtn.addEventListener("click", (e) => {
      e.preventDefault();
      setIndex(currentIndex - 1);
    });
  }

  ensureThumbs();
  buildDots();
  thumbElsInit();
  setIndex(0); 

  const form = document.getElementById("optionsForm");
  const addToCart = document.getElementById("addToCart");
  const singleDetails = document.getElementById("singleDetails");
  const doubleDetails = document.getElementById("doubleDetails");

  function updateCartLink() {
    if (!form || !addToCart) return;
    const fragranceRadio = form.querySelector(
      'input[name="fragrance"]:checked'
    );
    const purchaseRadio = form.querySelector('input[name="purchase"]:checked');

    const fragrance = fragranceRadio ? fragranceRadio.value : "original";
    const purchase = purchaseRadio ? purchaseRadio.value : "single";
    addToCart.href = `/cart?f=${encodeURIComponent(
      fragrance
    )}&type=${encodeURIComponent(purchase)}`;

    form.querySelectorAll(".purchase-option-row").forEach((row) => {
      const radio = row.querySelector('input[name="purchase"]');
      if (radio && radio.checked) row.classList.add("selected-purchase");
      else row.classList.remove("selected-purchase");
    });

    if (singleDetails)
      singleDetails.classList.toggle("hidden", purchase !== "single");
    if (doubleDetails)
      doubleDetails.classList.toggle("hidden", purchase !== "double");
  }

  if (form) {
    form
      .querySelectorAll('input[type="radio"]')
      .forEach((r) => r.addEventListener("change", updateCartLink));
    updateCartLink();
  }

  const accordionItems = document.querySelectorAll(".accordion-item");

  accordionItems.forEach((item) => {
    const btn = item.querySelector(".accordion-toggle");
    const content = item.querySelector(".accordion-content");

    if (!btn || !content) return;

    if (item.classList.contains("open")) {
      content.style.maxHeight = content.scrollHeight + "px";
      btn.setAttribute("aria-expanded", "true");
    } else {
      content.style.maxHeight = null;
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      accordionItems.forEach((i) => {
        const c = i.querySelector(".accordion-content");
        const toggle = i.querySelector(".accordion-toggle");
        const ic = i.querySelector(".chev");

        i.classList.remove("open");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
        if (ic) {
          ic.classList.remove("fa-minus");
          ic.classList.add("fa-plus");
        }
        if (c) c.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        const ic2 = item.querySelector(".chev");
        if (ic2) {
          ic2.classList.remove("fa-plus");
          ic2.classList.add("fa-minus");
        }
        content.style.maxHeight = content.scrollHeight + "px";
      } else {
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });
});
