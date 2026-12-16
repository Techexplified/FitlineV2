(() => {
  const root = document.getElementById("fitline-app-root");
  if (!root) return;

  const productId = root.dataset.productId || "";
  const shop = root.dataset.shop || "";
  const countryCode = root.dataset.country || "US";

  const VISITOR_KEY = "fitline_visitor_id";
  let visitorId = localStorage.getItem(VISITOR_KEY);
  if (!visitorId) {
    visitorId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(VISITOR_KEY, visitorId);
  }

  function trackEvent(guideId, eventType, extra = {}) {
    fetch("/apps/fitline", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guideId,
        productId: productId ? `gid://shopify/Product/${productId}` : null,
        visitorId,
        eventType,
        ...extra,
      }),
    }).catch(() => {});
  }

  function getSavedSizeKey(shopDomain, category) {
    return `fitline_saved_size_${shopDomain}_${category || "apparel"}`;
  }

  function readSavedSize(shopDomain, category, rememberEnabled) {
    if (!rememberEnabled) return null;
    try {
      const storageKey = getSavedSizeKey(shopDomain, category);
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
        localStorage.removeItem(storageKey);
        return null;
      }
      return parsed?.size || null;
    } catch {
      return null;
    }
  }

  function writeSavedSize(shopDomain, category, size, rememberDays) {
    const days = Number(rememberDays) || 90;
    const expiresAt = Date.now() + days * 24 * 60 * 60 * 1000;
    localStorage.setItem(
      getSavedSizeKey(shopDomain, category),
      JSON.stringify({ size, expiresAt }),
    );
  }

  function removeSavedSize(shopDomain, category) {
    localStorage.removeItem(getSavedSizeKey(shopDomain, category));
  }

  const BRAND_OFFSETS = {
    Zara: -1,
    Mango: -1,
    Shein: -1,
    ASOS: 0,
    Uniqlo: 0,
    Nike: 0,
    Adidas: 0,
    "H&M": 1,
    Gap: 1,
    "Levi's": 0,
  };

  function getFallbackDiagramDataUrl(templateId) {
    let inner =
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
      '<path d="M90 28L70 42L79 60L92 52V122H168V52L181 60L190 42L170 28C163 36 149 41 130 41C111 41 97 36 90 28Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
      '<line x1="92" y1="68" x2="168" y2="68" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
      '<line x1="92" y1="96" x2="168" y2="96" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
      '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">Measure Chest, Waist &amp; Length flat</text>';
    if (templateId === "footwear") {
      inner =
        '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M58 96C52 82 60 58 84 54C102 51 116 62 142 64C172 67 204 72 206 90C208 106 184 110 144 110C106 110 66 112 58 96Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="56" y1="122" x2="206" y2="122" stroke="#2563EB" stroke-width="2"/>' +
        '<text x="130" y="142" font-family="sans-serif" font-size="10" fill="#475569" text-anchor="middle">Measure heel to longest toe</text>';
    } else if (templateId === "dresses") {
      inner =
        '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M104 22L94 56L76 122H184L166 56L156 22C149 28 140 31 130 31C120 31 111 28 104 22Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="97" y1="45" x2="163" y2="45" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="94" y1="64" x2="166" y2="64" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">Measure Bust, Waist &amp; Length</text>';
    }
    return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 150" fill="none">${inner}</svg>`)}`;
  }

  function convertNumberString(raw, toUnit) {
    const factor = toUnit === "in" ? 1 / 2.54 : 2.54;
    return String(raw || "").replace(/\d+(\.\d+)?/g, (match) => {
      const n = Number.parseFloat(match);
      if (Number.isNaN(n)) return match;
      const val = n * factor;
      return toUnit === "in"
        ? val.toFixed(1).replace(/\.0$/, "")
        : String(Math.round(val));
    });
  }

  function parseCellMidpoint(raw) {
    const nums = String(raw || "")
      .match(/\d+(\.\d+)?/g)
      ?.map((n) => Number.parseFloat(n))
      .filter((n) => !Number.isNaN(n));
    if (!nums || nums.length === 0) return null;
    if (nums.length === 1) return nums[0];
    return (nums[0] + nums[1]) / 2;
  }

  function scopeCss(rawCss, scopeSelector) {
    if (!rawCss || !rawCss.trim()) return "";
    return rawCss.replace(/([^{}@]+)\{/g, (match, group) => {
      const scoped = group
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `${scopeSelector} ${s}`)
        .join(", ");
      return scoped ? `${scoped} {` : match;
    });
  }

  function attachRecommendationToCartForms(size, guideId) {
    const forms = document.querySelectorAll('form[action*="/cart/add"]');
    forms.forEach((form) => {
      let input = form.querySelector('input[name="properties[_fitline_reco]"]');
      if (!input) {
        input = document.createElement("input");
        input.type = "hidden";
        input.name = "properties[_fitline_reco]";
        form.appendChild(input);
      }
      input.value = size;

      if (!form.dataset.fitlineBound) {
        form.dataset.fitlineBound = "true";
        form.addEventListener("submit", () => {
          if (input.value) {
            trackEvent(guideId, "add_to_cart", { recommendedSize: input.value });
          }
        });
      }
    });
  }

  function selectThemeVariantBySize(size) {
    const inputs = document.querySelectorAll(
      'input[type="radio"][name*="Size" i], input[type="radio"][name*="size" i], select[name*="Size" i] option',
    );
    inputs.forEach((el) => {
      if (el.tagName === "OPTION") {
        if (el.value.trim().toLowerCase() === size.trim().toLowerCase()) {
          el.selected = true;
          el.parentElement.dispatchEvent(new Event("change", { bubbles: true }));
        }
      } else if (
        el.value &&
        el.value.trim().toLowerCase() === size.trim().toLowerCase()
      ) {
        el.checked = true;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }

  function initWidget(guide) {
    if (!guide) return;

    const btnRadius =
      guide.corners === "sharp"
        ? "2px"
        : guide.corners === "round"
          ? "9999px"
          : "7px";
    const panelRadius =
      guide.corners === "sharp"
        ? "2px"
        : guide.corners === "round"
          ? "16px"
          : "10px";

    const baseUnit = guide.unit === "inches" ? "in" : "cm";
    let activeUnit =
      guide.autoCountryUnits && countryCode === "US" ? "in" : baseUnit;
    let activeTab = "chart";
    let isOpen = guide.placement === "inline";
    let activeIntlSystem = (guide.intlSystems && guide.intlSystems[0]) || "";

    const availableMethods = [];
    if (guide.measurementsEnabled) {
      availableMethods.push({ id: "measurements", label: "Measurements" });
    }
    if (guide.quickFitEnabled) {
      availableMethods.push({ id: "quick_fit", label: "Quick fit" });
    }
    if (guide.brandCompareEnabled) {
      availableMethods.push({ id: "brand", label: "Brand" });
    }

    const guideCategory = guide.templateId || "apparel";
    let findMethod = availableMethods[0]?.id || "measurements";
    let savedSize = readSavedSize(shop, guideCategory, guide.rememberEnabled);

    // State for Fit Finder inputs
    const chartCols = guide.measurements || ["Chest"];
    const validAskCols = (guide.askMeasurements || []).filter((col) =>
      chartCols.includes(col),
    );
    const askCols =
      validAskCols.length > 0 ? validAskCols : chartCols.slice(0, 2);
    const measureValues = {};
    askCols.forEach((col) => {
      measureValues[col] = "";
    });
    let measureError = "";
    let quickHeight = "165";
    let quickWeight = "62";
    let quickAge = "25 to 34";
    let quickBodyShape = "Regular";
    let quickFitPref = "Regular";

    const enabledBrands = (guide.brands || []).filter((b) => b.selected);
    let selectedBrand = enabledBrands[0]?.name || "Zara";
    let selectedBrandSize =
      guide.rows?.[Math.floor((guide.rows.length || 1) / 2)]?.size || "M";
    let saveSizeTicked = Boolean(guide.saveTickedDefault);
    let currentReco = null;

    if (savedSize) {
      attachRecommendationToCartForms(savedSize, guide.id);
    }

    const mountTarget =
      document.querySelector('form[action*="/cart/add"]') || root;

    const widgetContainer = document.createElement("div");
    widgetContainer.id = "fitline-storefront-widget";
    widgetContainer.style.fontFamily = guide.fontFamily || "inherit";

    if (guide.fontFamily && guide.fontFamily !== "inherit") {
      const fontMatch = String(guide.fontFamily).match(/"([^"]+)"/);
      const fontName = fontMatch?.[1];
      if (
        fontName &&
        !["Times New Roman", "Georgia"].includes(fontName) &&
        !document.querySelector(`link[data-fitline-font="${fontName}"]`)
      ) {
        const fontLink = document.createElement("link");
        fontLink.rel = "stylesheet";
        fontLink.dataset.fitlineFont = fontName;
        fontLink.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName).replace(/%20/g, "+")}:wght@400;500;600;700&display=swap`;
        document.head.appendChild(fontLink);
      }
    }

    if (guide.customCss) {
      const styleTag = document.createElement("style");
      styleTag.textContent = scopeCss(
        guide.customCss,
        "#fitline-storefront-widget",
      );
      widgetContainer.appendChild(styleTag);
    }

    const triggerWrap = document.createElement("div");
    triggerWrap.className = "fitline-trigger-wrap";

    if (guide.placement !== "inline") {
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "fitline-trigger-btn";
      openBtn.textContent = guide.buttonLabel || "Size guide";
      openBtn.style.borderRadius = btnRadius;
      openBtn.style.backgroundColor = guide.primaryColor || "#2563EB";
      openBtn.style.borderColor = guide.primaryColor || "#2563EB";
      openBtn.style.color = "#ffffff";
      openBtn.addEventListener("click", () => {
        activeTab = "chart";
        isOpen = true;
        trackEvent(guide.id, "guide_opened");
        renderModal();
      });

      if (guide.placement === "floating") {
        openBtn.className = "fitline-floating-tab";
        document.body.appendChild(openBtn);
      } else {
        triggerWrap.appendChild(openBtn);
      }
    }

    if (guide.fitEnabled) {
      const findBtn = document.createElement("button");
      findBtn.type = "button";
      findBtn.className = "fitline-find-btn";
      findBtn.textContent = "Find my size";
      findBtn.style.borderRadius = btnRadius;
      findBtn.addEventListener("click", () => {
        activeTab = "fit";
        isOpen = true;
        trackEvent(guide.id, "guide_opened");
        trackEvent(guide.id, "find_size_started");
        renderModal();
      });
      triggerWrap.appendChild(findBtn);
    }

    const savedBadge = document.createElement("span");
    savedBadge.className = "fitline-saved-pill";
    function syncSavedBadge() {
      if (savedSize && guide.rememberEnabled) {
        savedBadge.textContent = `Your size: ${savedSize}`;
        if (!savedBadge.parentNode) {
          triggerWrap.appendChild(savedBadge);
        }
      } else if (savedBadge.parentNode) {
        savedBadge.parentNode.removeChild(savedBadge);
      }
    }
    syncSavedBadge();

    if (mountTarget !== root) {
      mountTarget.parentNode.insertBefore(triggerWrap, mountTarget);
    } else {
      root.appendChild(triggerWrap);
    }

    const modalRoot = document.createElement("div");
    widgetContainer.appendChild(modalRoot);
    if (guide.placement === "inline") {
      triggerWrap.after(widgetContainer);
    } else {
      document.body.appendChild(widgetContainer);
    }

    function computeMeasurementSize() {
      const rows = guide.rows || [];
      if (rows.length === 0) return { size: "M", note: "Default recommendation." };
      const hasNumericInput = askCols.some((col) => {
        const val = Number.parseFloat(measureValues[col]);
        return !Number.isNaN(val) && val > 0;
      });
      if (!hasNumericInput) {
        return { error: "Please enter at least one measurement." };
      }
      let bestRow = rows[0];
      let bestDist = Infinity;

      rows.forEach((row) => {
        let dist = 0;
        let count = 0;
        askCols.forEach((col) => {
          const val = Number.parseFloat(measureValues[col]);
          const rawCell = row.values?.[col] || "";
          const convertedCell =
            activeUnit === baseUnit
              ? rawCell
              : convertNumberString(rawCell, activeUnit);
          const mid = parseCellMidpoint(convertedCell);
          if (!Number.isNaN(val) && val > 0 && mid != null) {
            dist += Math.abs(val - mid);
            count += 1;
          }
        });
        if (count > 0 && dist < bestDist) {
          bestDist = dist;
          bestRow = row;
        }
      });
      return {
        size: bestRow.size,
        note: `Matched to ${bestRow.size} from your ${guide.title} chart.`,
      };
    }

    function computeQuickFitSize() {
      const rows = guide.rows || [];
      const h = Number.parseFloat(quickHeight) || 165;
      const w = Number.parseFloat(quickWeight) || 62;
      let ratio = (w - 48) / 38 + (h - 155) / 50;
      if (quickBodyShape === "Broad") ratio += 0.14;
      if (quickBodyShape === "Slim") ratio -= 0.12;
      if (quickFitPref === "Loose") ratio += 0.12;
      if (quickFitPref === "Snug") ratio -= 0.12;
      if (quickAge === "45 to 54" || quickAge === "55+") ratio += 0.04;
      const clamped = Math.max(0, Math.min(0.99, ratio));
      const idx =
        rows.length > 0
          ? Math.min(rows.length - 1, Math.floor(clamped * rows.length))
          : 0;
      const size = rows[idx]?.size || "M";
      return {
        size,
        note: "Based on your height, weight, and fit preferences.",
      };
    }

    function computeBrandSize() {
      const activeBrandObj = enabledBrands.find((b) => b.name === selectedBrand);
      const brandSizes =
        !["footwear", "rings", "kids", "intimates"].includes(guideCategory) &&
        Array.isArray(activeBrandObj?.sizes) &&
        activeBrandObj.sizes.length > 0
          ? activeBrandObj.sizes
          : (guide.rows || []).map((r) => r.size);
      const rows = guide.rows || [];
      if (rows.length === 0) {
        return {
          size: selectedBrandSize,
          note: `Matched from ${selectedBrand} size ${selectedBrandSize}.`,
        };
      }
      let idx = rows.findIndex(
        (r) =>
          String(r.size).trim().toLowerCase() ===
          String(selectedBrandSize || "").trim().toLowerCase(),
      );
      if (idx === -1) {
        const bIdx = brandSizes.findIndex(
          (s) =>
            String(s).trim().toLowerCase() ===
            String(selectedBrandSize || "").trim().toLowerCase(),
        );
        if (bIdx !== -1 && brandSizes.length > 1) {
          idx = Math.round((bIdx / (brandSizes.length - 1)) * (rows.length - 1));
        } else {
          idx = Math.floor(rows.length / 2);
        }
      }
      const offset =
        typeof activeBrandObj?.offset === "number"
          ? activeBrandObj.offset
          : (BRAND_OFFSETS[selectedBrand] ?? 0);
      const targetIdx = Math.max(0, Math.min(rows.length - 1, idx + offset));
      const targetSize = rows[targetIdx]?.size || selectedBrandSize;
      const fitNote =
        offset < 0
          ? `${selectedBrand} tends to run smaller, so we matched ${targetSize}.`
          : offset > 0
            ? `${selectedBrand} tends to run relaxed, so we matched ${targetSize}.`
            : `Matched from ${selectedBrand} size ${selectedBrandSize}.`;
      return { size: targetSize, note: fitNote };
    }

    function renderDiagramElement() {
      const box = document.createElement("div");
      box.style.padding = "12px 0";
      const img = document.createElement("img");
      img.src = guide.imageUrl || getFallbackDiagramDataUrl(guide.templateId);
      img.alt = "How to measure";
      img.style.maxWidth = "100%";
      img.style.borderRadius = "8px";
      img.style.display = "block";
      box.appendChild(img);
      const caption = document.createElement("p");
      caption.style.fontSize = "13px";
      caption.style.margin = "8px 0 0";
      caption.textContent =
        guide.imageCaption ||
        "Measure around the fullest part keeping the tape horizontal.";
      box.appendChild(caption);
      return box;
    }

    function renderModal() {
      modalRoot.innerHTML = "";
      if (!isOpen) return;

      const wrapper = document.createElement("div");
      wrapper.className =
        guide.placement === "inline" ? "" : "fitline-backdrop";
      if (guide.placement !== "inline") {
        wrapper.addEventListener("click", (event) => {
          if (event.target === wrapper) {
            isOpen = false;
            renderModal();
          }
        });
      }

      const panel = document.createElement("div");
      panel.className =
        guide.placement === "inline" ? "fitline-inline-panel" : "fitline-panel";
      panel.style.borderRadius = panelRadius;
      panel.style.color = guide.textColor || "#1E3A5F";

      const header = document.createElement("div");
      header.className = "fitline-header";
      const title = document.createElement("h3");
      title.className = "fitline-title";
      title.textContent = guide.buttonLabel || "Size guide";
      header.appendChild(title);

      if (guide.placement !== "inline") {
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "fitline-close";
        closeBtn.textContent = "×";
        closeBtn.addEventListener("click", () => {
          isOpen = false;
          renderModal();
        });
        header.appendChild(closeBtn);
      }
      panel.appendChild(header);

      const tabs = document.createElement("div");
      tabs.className = "fitline-tabs";
      [
        { id: "chart", label: "Size chart" },
        { id: "measure", label: "How to measure" },
        ...(guide.fitEnabled ? [{ id: "fit", label: "Find my size" }] : []),
      ].forEach((tab) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "fitline-tab";
        btn.textContent = tab.label;
        if (activeTab === tab.id) {
          btn.style.color = guide.primaryColor || "#2563EB";
          btn.style.fontWeight = "600";
          btn.style.borderBottomColor = guide.primaryColor || "#2563EB";
        }
        btn.addEventListener("click", () => {
          activeTab = tab.id;
          if (tab.id === "fit") {
            trackEvent(guide.id, "find_size_started");
          }
          renderModal();
        });
        tabs.appendChild(btn);
      });
      panel.appendChild(tabs);

      if (activeTab === "chart") {
        if (guide.imagePlacement === "Above size chart") {
          panel.appendChild(renderDiagramElement());
        }

        const controls = document.createElement("div");
        controls.className = "fitline-controls";
        const unitWrap = document.createElement("div");
        unitWrap.className = "fitline-unit-toggle";
        ["cm", "in"].forEach((u) => {
          const ub = document.createElement("button");
          ub.type = "button";
          ub.className = "fitline-unit-btn";
          ub.textContent = u;
          if (activeUnit === u) {
            ub.style.backgroundColor = guide.primaryColor || "#2563EB";
            ub.style.color = "#ffffff";
          }
          ub.addEventListener("click", () => {
            activeUnit = u;
            renderModal();
          });
          unitWrap.appendChild(ub);
        });
        controls.appendChild(unitWrap);

        if ((guide.intlSystems || []).length > 0) {
          const sysSelect = document.createElement("select");
          sysSelect.className = "fitline-sys-select";
          (guide.intlSystems || []).forEach((sys) => {
            const opt = document.createElement("option");
            opt.value = sys;
            opt.textContent = `Size system: ${sys}`;
            if (sys === activeIntlSystem) opt.selected = true;
            sysSelect.appendChild(opt);
          });
          sysSelect.addEventListener("change", (e) => {
            activeIntlSystem = e.target.value;
            renderModal();
          });
          controls.appendChild(sysSelect);
        }

        panel.appendChild(controls);

        const tableWrap = document.createElement("div");
        tableWrap.className = "fitline-table-wrap";
        const table = document.createElement("table");
        table.className = `fitline-table ${
          guide.tableStyle === "striped"
            ? "is-striped"
            : guide.tableStyle === "bordered"
              ? "is-bordered"
              : ""
        }`;
        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        const cols = [
          "Size",
          ...(activeIntlSystem ? [activeIntlSystem] : []),
          ...(guide.measurements || []),
        ];
        cols.forEach((col) => {
          const th = document.createElement("th");
          th.textContent = col;
          headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        (guide.rows || []).forEach((row) => {
          const tr = document.createElement("tr");
          const sizeTd = document.createElement("td");
          sizeTd.textContent = row.size;
          sizeTd.style.fontWeight = "600";
          tr.appendChild(sizeTd);

          if (activeIntlSystem) {
            const td = document.createElement("td");
            td.textContent = row.intl?.[activeIntlSystem] || "-";
            tr.appendChild(td);
          }

          (guide.measurements || []).forEach((m) => {
            const td = document.createElement("td");
            const raw = row.values?.[m] || "-";
            td.textContent =
              activeUnit === baseUnit
                ? raw
                : convertNumberString(raw, activeUnit);
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        tableWrap.appendChild(table);
        panel.appendChild(tableWrap);

        if (guide.imagePlacement === "Below size chart") {
          panel.appendChild(renderDiagramElement());
        }
      } else if (activeTab === "measure") {
        panel.appendChild(renderDiagramElement());
      } else if (activeTab === "fit") {
        if (availableMethods.length > 1) {
          const methodRow = document.createElement("div");
          methodRow.className = "fitline-method-pills";
          availableMethods.forEach((m) => {
            const mb = document.createElement("button");
            mb.type = "button";
            mb.className = `fitline-method-pill ${
              findMethod === m.id ? "is-active" : ""
            }`;
            mb.textContent = m.label;
            mb.addEventListener("click", () => {
              findMethod = m.id;
              renderModal();
            });
            methodRow.appendChild(mb);
          });
          panel.appendChild(methodRow);
        }

        const fieldsWrap = document.createElement("div");
        if (findMethod === "measurements") {
          const row = document.createElement("div");
          row.className = "fitline-field-row";
          askCols.forEach((col) => {
            const colWrap = document.createElement("div");
            const lbl = document.createElement("label");
            lbl.className = "fitline-field-label";
            lbl.textContent = `${col} (${activeUnit})`;
            const inp = document.createElement("input");
            inp.type = "text";
            inp.className = "fitline-input";
            inp.placeholder = `Enter ${col}`;
            inp.value = measureValues[col] || "";
            inp.addEventListener("input", (e) => {
              measureValues[col] = e.target.value;
            });
            colWrap.appendChild(lbl);
            colWrap.appendChild(inp);
            row.appendChild(colWrap);
          });
          fieldsWrap.appendChild(row);
        } else if (findMethod === "quick_fit") {
          const row = document.createElement("div");
          row.className = "fitline-field-row";

          const hWrap = document.createElement("div");
          hWrap.innerHTML = `<label class="fitline-field-label">Height (cm)</label>`;
          const hInp = document.createElement("input");
          hInp.className = "fitline-input";
          hInp.value = quickHeight;
          hInp.addEventListener("input", (e) => {
            quickHeight = e.target.value;
          });
          hWrap.appendChild(hInp);
          row.appendChild(hWrap);

          const wWrap = document.createElement("div");
          wWrap.innerHTML = `<label class="fitline-field-label">Weight (kg)</label>`;
          const wInp = document.createElement("input");
          wInp.className = "fitline-input";
          wInp.value = quickWeight;
          wInp.addEventListener("input", (e) => {
            quickWeight = e.target.value;
          });
          wWrap.appendChild(wInp);
          row.appendChild(wWrap);

          if ((guide.quickFitQuestions || []).includes("Age")) {
            const aWrap = document.createElement("div");
            aWrap.innerHTML = `<label class="fitline-field-label">Age</label>`;
            const aSel = document.createElement("select");
            aSel.className = "fitline-input";
            ["18 to 24", "25 to 34", "35 to 44", "45 to 54", "55+"].forEach(
              (age) => {
                const opt = document.createElement("option");
                opt.value = age;
                opt.textContent = age;
                if (age === quickAge) opt.selected = true;
                aSel.appendChild(opt);
              },
            );
            aSel.addEventListener("change", (e) => {
              quickAge = e.target.value;
            });
            aWrap.appendChild(aSel);
            row.appendChild(aWrap);
          }

          fieldsWrap.appendChild(row);

          if ((guide.quickFitQuestions || []).includes("Body shape")) {
            const bsWrap = document.createElement("div");
            bsWrap.style.marginTop = "10px";
            bsWrap.innerHTML = `<span class="fitline-field-label">Body shape</span>`;
            const pills = document.createElement("div");
            pills.className = "fitline-choice-row";
            ["Slim", "Regular", "Broad"].forEach((s) => {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = `fitline-choice-pill ${
                quickBodyShape === s ? "is-active" : ""
              }`;
              btn.textContent = s;
              btn.addEventListener("click", () => {
                quickBodyShape = s;
                renderModal();
              });
              pills.appendChild(btn);
            });
            bsWrap.appendChild(pills);
            fieldsWrap.appendChild(bsWrap);
          }

          if ((guide.quickFitQuestions || []).includes("Fit preference")) {
            const fpWrap = document.createElement("div");
            fpWrap.style.marginTop = "10px";
            fpWrap.innerHTML = `<span class="fitline-field-label">How do you like it to fit?</span>`;
            const pills = document.createElement("div");
            pills.className = "fitline-choice-row";
            ["Snug", "Regular", "Loose"].forEach((f) => {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = `fitline-choice-pill ${
                quickFitPref === f ? "is-active" : ""
              }`;
              btn.textContent = f;
              btn.addEventListener("click", () => {
                quickFitPref = f;
                renderModal();
              });
              pills.appendChild(btn);
            });
            fpWrap.appendChild(pills);
            fieldsWrap.appendChild(fpWrap);
          }
        } else if (findMethod === "brand") {
          const row = document.createElement("div");
          row.className = "fitline-field-row";

          const bWrap = document.createElement("div");
          bWrap.innerHTML = `<label class="fitline-field-label">Brand</label>`;
          const bSel = document.createElement("select");
          bSel.className = "fitline-input";
          (enabledBrands.length > 0
            ? enabledBrands
            : [{ name: "Zara" }]
          ).forEach((b) => {
            const opt = document.createElement("option");
            opt.value = b.name;
            opt.textContent = b.name;
            if (b.name === selectedBrand) opt.selected = true;
            bSel.appendChild(opt);
          });
          bSel.addEventListener("change", (e) => {
            selectedBrand = e.target.value;
            const pickedObj = enabledBrands.find((b) => b.name === selectedBrand);
            const nextSizes =
              !["footwear", "rings", "kids", "intimates"].includes(guideCategory) &&
              Array.isArray(pickedObj?.sizes) &&
              pickedObj.sizes.length > 0
                ? pickedObj.sizes
                : (guide.rows || []).map((r) => r.size);
            if (nextSizes.length > 0 && !nextSizes.includes(selectedBrandSize)) {
              selectedBrandSize = nextSizes[Math.floor(nextSizes.length / 2)];
            }
            renderModal();
          });
          bWrap.appendChild(bSel);
          row.appendChild(bWrap);

          const sWrap = document.createElement("div");
          sWrap.innerHTML = `<label class="fitline-field-label">Your usual size</label>`;
          const sSel = document.createElement("select");
          sSel.className = "fitline-input";
          const currentBrandObj = enabledBrands.find((b) => b.name === selectedBrand);
          const brandSizeList =
            !["footwear", "rings", "kids", "intimates"].includes(guideCategory) &&
            Array.isArray(currentBrandObj?.sizes) &&
            currentBrandObj.sizes.length > 0
              ? currentBrandObj.sizes
              : (guide.rows || []).map((r) => r.size);
          brandSizeList.forEach((sz) => {
            const opt = document.createElement("option");
            opt.value = sz;
            opt.textContent = sz;
            if (sz === selectedBrandSize) opt.selected = true;
            sSel.appendChild(opt);
          });
          sSel.addEventListener("change", (e) => {
            selectedBrandSize = e.target.value;
          });
          sWrap.appendChild(sSel);
          row.appendChild(sWrap);

          fieldsWrap.appendChild(row);
        }

        panel.appendChild(fieldsWrap);

        if (measureError && findMethod === "measurements") {
          const errEl = document.createElement("p");
          errEl.style.margin = "8px 0 0";
          errEl.style.fontSize = "12px";
          errEl.style.color = "#dc2626";
          errEl.textContent = measureError;
          panel.appendChild(errEl);
        }

        const calcBtn = document.createElement("button");
        calcBtn.type = "button";
        calcBtn.className = "fitline-submit-btn";
        calcBtn.textContent = "Recommend my size";
        calcBtn.addEventListener("click", () => {
          measureError = "";
          if (findMethod === "measurements") {
            const res = computeMeasurementSize();
            if (res.error) {
              measureError = res.error;
              renderModal();
              return;
            }
            currentReco = res;
          } else if (findMethod === "quick_fit") {
            currentReco = computeQuickFitSize();
          } else {
            currentReco = computeBrandSize();
          }
          savedSize = currentReco.size;
          if (guide.rememberEnabled && guide.saveTickedDefault && saveSizeTicked) {
            writeSavedSize(shop, guideCategory, currentReco.size, guide.rememberDays);
          }
          syncSavedBadge();
          attachRecommendationToCartForms(currentReco.size, guide.id);
          trackEvent(guide.id, "recommendation_shown", {
            method: findMethod,
            recommendedSize: currentReco.size,
          });
          renderModal();
        });
        panel.appendChild(calcBtn);

        if (currentReco) {
          const recoBox = document.createElement("div");
          recoBox.className = "fitline-reco-box";

          const left = document.createElement("div");
          left.style.display = "flex";
          left.style.alignItems = "center";
          left.style.gap = "10px";

          const badge = document.createElement("div");
          badge.className = "fitline-reco-badge";
          badge.textContent = currentReco.size;

          const info = document.createElement("div");
          const heading = document.createElement("strong");
          heading.textContent = `Recommended size: ${currentReco.size}`;
          const note = document.createElement("div");
          note.style.fontSize = "12px";
          note.style.color = "#6d7175";
          note.textContent = currentReco.note;
          info.appendChild(heading);
          info.appendChild(note);

          if (guide.rememberEnabled && guide.saveTickedDefault) {
            const saveLbl = document.createElement("label");
            saveLbl.className = "fitline-save-check";
            const saveChk = document.createElement("input");
            saveChk.type = "checkbox";
            saveChk.checked = saveSizeTicked;
            saveChk.addEventListener("change", (e) => {
              saveSizeTicked = e.target.checked;
              if (saveSizeTicked) {
                writeSavedSize(shop, guideCategory, currentReco.size, guide.rememberDays);
                savedSize = currentReco.size;
              } else {
                removeSavedSize(shop, guideCategory);
                savedSize = null;
              }
              syncSavedBadge();
            });
            saveLbl.appendChild(saveChk);
            saveLbl.appendChild(
              document.createTextNode("Save my size for other products"),
            );
            info.appendChild(saveLbl);
          }

          left.appendChild(badge);
          left.appendChild(info);

          const selectBtn = document.createElement("button");
          selectBtn.type = "button";
          selectBtn.className = "fitline-select-size-btn";
          selectBtn.textContent = `Select size ${currentReco.size}`;
          selectBtn.addEventListener("click", () => {
            selectThemeVariantBySize(currentReco.size);
            isOpen = false;
            renderModal();
          });

          recoBox.appendChild(left);
          recoBox.appendChild(selectBtn);
          panel.appendChild(recoBox);
        }
      }

      if (!guide.removeBranding) {
        const powered = document.createElement("p");
        powered.className = "fitline-powered";
        powered.textContent = "Powered by Fitline";
        panel.appendChild(powered);
      }

      wrapper.appendChild(panel);
      modalRoot.appendChild(wrapper);
    }

    if (guide.placement === "inline") {
      renderModal();
    }
  }

  fetch(
    `/apps/fitline?product_id=${encodeURIComponent(productId)}&shop=${encodeURIComponent(shop)}`,
  )
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data?.guide) {
        initWidget(data.guide);
      }
    })
    .catch(() => {});
})();
