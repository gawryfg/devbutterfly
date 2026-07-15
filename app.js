const TRAITS = {
  development_time: {
    label: "Tempo de desenvolvimento",
    slope: -0.091,
    color: "#3e91b5",
    trendColor: "#e84f4f",
  },
  growth_rate: {
    label: "Taxa de crescimento",
    slope: 0.078,
    color: "#e84f4f",
    trendColor: "#e84f4f",
  },
  body_mass: {
    label: "Massa corporal",
    slope: 0.004,
    color: "#b88a21",
    trendColor: "#e84f4f",
  },
};

const state = {
  rows: [],
  trait: "development_time",
  family: "all",
};

const numberPt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (char === '"' && quoted && next === '"') {
      field += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(field);
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  const headers = rows.shift();
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index]])));
}

function formatSigned(value, suffix = "%") {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${numberPt.format(Math.abs(value))}${suffix}`;
}

function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  const hashTarget = window.location.hash ? document.querySelector(window.location.hash) : null;
  if (hashTarget) hashTarget.querySelectorAll(".reveal").forEach((item) => item.classList.add("in-view"));
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("in-view"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(item);
  });

  const revealVisible = () => {
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.08 && rect.bottom > -20) item.classList.add("in-view");
    });
  };
  window.addEventListener("hashchange", () => requestAnimationFrame(revealVisible));
  window.addEventListener("pageshow", () => requestAnimationFrame(revealVisible));
  window.setTimeout(revealVisible, 700);
}

function setupProgress() {
  const bar = document.querySelector("#pageProgress");
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

const cycleTimers = new WeakMap();

function setCycleSpeed(container, speed) {
  const frames = [...container.querySelectorAll(".cycle-frame")];
  if (!frames.length) return;

  const previousTimer = cycleTimers.get(container);
  if (previousTimer) window.clearInterval(previousTimer);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let currentIndex = reducedMotion ? frames.length - 1 : Number(container.dataset.cycleIndex || 0);

  const showFrame = (index) => {
    frames.forEach((frame, frameIndex) => frame.classList.toggle("is-active", frameIndex === index));
    container.dataset.cycleIndex = String(index);
  };

  showFrame(currentIndex);
  if (reducedMotion) return;

  const timer = window.setInterval(() => {
    currentIndex = (currentIndex + 1) % frames.length;
    showFrame(currentIndex);
  }, (speed * 1000) / frames.length);
  cycleTimers.set(container, timer);
}

function setupHeroInteraction() {
  const visual = document.querySelector("#heroVisual");
  const pulseButton = document.querySelector("#pulseButton");
  if (!visual || !pulseButton) return;
  setCycleSpeed(visual, 12);

  pulseButton.addEventListener("click", () => {
    const pressed = pulseButton.getAttribute("aria-pressed") === "true";
    pulseButton.setAttribute("aria-pressed", String(!pressed));
    setCycleSpeed(visual, pressed ? 12 : 4.8);
    pulseButton.lastChild.textContent = pressed ? " Sentir o ritmo" : " Ritmo acelerado";
  });

  if (!window.matchMedia("(pointer: fine)").matches) return;
  document.querySelector(".hero").addEventListener("pointermove", (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    visual.style.transform = `translate3d(${x * 9}px, ${y * 7}px, 0)`;
  });
}

function setupSimulator() {
  const slider = document.querySelector("#temperatureSlider");
  const output = document.querySelector("#temperatureOutput");
  const butterfly = document.querySelector("#simButterfly");
  const results = {
    growth: document.querySelector("#growthResult"),
    time: document.querySelector("#timeResult"),
    mass: document.querySelector("#massResult"),
  };

  const update = () => {
    const delta = Number(slider.value);
    const growth = (Math.pow(1 + 0.078, delta) - 1) * 100;
    const time = (Math.pow(1 - 0.091, delta) - 1) * 100;
    const mass = (Math.pow(1 + 0.004, delta) - 1) * 100;
    output.textContent = `+${numberPt.format(delta)}°C`;
    results.growth.textContent = formatSigned(growth);
    results.time.textContent = formatSigned(time);
    results.mass.textContent = formatSigned(mass);
    setCycleSpeed(butterfly, Math.max(4.2, 10.8 - delta * 1.25));
    butterfly.style.transform = `scale(${1 + delta * 0.014})`;
  };

  slider.addEventListener("input", update);
  update();
}

function tickValues(min, max, count = 5) {
  const span = max - min || 1;
  const raw = span / count;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  const normalized = raw / power;
  const nice = normalized < 1.5 ? 1 : normalized < 3 ? 2 : normalized < 7 ? 5 : 10;
  const step = nice * power;
  const start = Math.ceil(min / step) * step;
  const ticks = [];
  for (let value = start; value <= max + step * 0.1; value += step) ticks.push(value);
  return ticks;
}

function percentile(values, fraction) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.round((sorted.length - 1) * fraction)];
}

function cleanSpecies(value) {
  return (value || "Espécie não informada").replaceAll("_", " ");
}

function drawChart() {
  const svg = document.querySelector("#effectChart");
  const tooltip = document.querySelector("#chartTooltip");
  const traitInfo = TRAITS[state.trait];
  const filtered = state.rows.filter(
    (row) => row.Measure === state.trait && (state.family === "all" || row.Family === state.family)
  );

  const width = 900;
  const height = 520;
  const margin = { top: 24, right: 34, bottom: 78, left: 92 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const xValues = filtered.map((row) => Number(row.TempRange));
  const yValues = filtered.map((row) => Number(row.yi));
  const xMax = Math.max(25, Math.ceil(Math.max(...xValues, 1) / 5) * 5);
  let yMin = Math.min(...yValues, -0.1);
  let yMax = Math.max(...yValues, 0.1);
  const yPadding = (yMax - yMin || 1) * 0.09;
  yMin -= yPadding;
  yMax += yPadding;

  const x = (value) => margin.left + (value / xMax) * plotWidth;
  const y = (value) => margin.top + ((yMax - value) / (yMax - yMin)) * plotHeight;
  const yTicks = tickValues(yMin, yMax, 5);
  const xTicks = Array.from({ length: xMax / 5 + 1 }, (_, index) => index * 5);

  const grid = yTicks
    .map(
      (value) => `<line class="grid-line" x1="${margin.left}" x2="${width - margin.right}" y1="${y(value)}" y2="${y(value)}" />
        <text class="axis-text" x="${margin.left - 14}" y="${y(value) + 4}" text-anchor="end">${formatSigned((Math.exp(value) - 1) * 100)}</text>`
    )
    .join("");

  const xAxis = xTicks
    .map(
      (value) => `<line class="axis-line" x1="${x(value)}" x2="${x(value)}" y1="${height - margin.bottom}" y2="${height - margin.bottom + 6}" />
        <text class="axis-text" x="${x(value)}" y="${height - margin.bottom + 25}" text-anchor="middle">${value}°</text>`
    )
    .join("");

  const slopeLog = Math.log(1 + traitInfo.slope);
  const trendEnd = Math.min(xMax, yMax / slopeLog || xMax);
  const trendStart = slopeLog < 0 ? Math.min(xMax, yMin / slopeLog) : 0;
  const trendX1 = slopeLog < 0 ? 0 : 0;
  const trendX2 = slopeLog < 0 ? trendStart : trendEnd;
  const trend = `<line class="trend-line" x1="${x(trendX1)}" y1="${y(slopeLog * trendX1)}" x2="${x(trendX2)}" y2="${y(slopeLog * trendX2)}" />`;

  const points = filtered
    .map((row, index) => {
      const inverseError = 1 / Math.max(Number(row.sei), 0.001);
      const radius = Math.max(3.2, Math.min(8, 2.7 + Math.log10(inverseError) * 2.1));
      return `<circle class="effect-point" data-point="${index}" cx="${x(Number(row.TempRange))}" cy="${y(Number(row.yi))}" r="${radius}" style="--point-color:${traitInfo.color}" />`;
    })
    .join("");

  svg.innerHTML = `
    <g aria-hidden="true">
      ${grid}
      ${yMin <= 0 && yMax >= 0 ? `<line class="zero-line" x1="${margin.left}" x2="${width - margin.right}" y1="${y(0)}" y2="${y(0)}" />` : ""}
      <line class="axis-line" x1="${margin.left}" x2="${width - margin.right}" y1="${height - margin.bottom}" y2="${height - margin.bottom}" />
      ${xAxis}
      ${trend}
      ${points}
      <text class="axis-label" x="${margin.left + plotWidth / 2}" y="${height - 18}" text-anchor="middle">Diferença entre tratamentos (Δ°C)</text>
      <text class="axis-label" transform="translate(20 ${margin.top + plotHeight / 2}) rotate(-90)" text-anchor="middle">Mudança em relação ao tratamento mais frio</text>
    </g>`;

  const circles = svg.querySelectorAll("[data-point]");
  circles.forEach((circle) => {
    const row = filtered[Number(circle.dataset.point)];
    const baseRadius = Number(circle.getAttribute("r"));
    const positionTooltip = (event) => {
      const xPos = Math.min(event.clientX + 16, window.innerWidth - 260);
      const yPos = Math.min(event.clientY + 16, window.innerHeight - 150);
      tooltip.style.left = `${Math.max(8, xPos)}px`;
      tooltip.style.top = `${Math.max(8, yPos)}px`;
    };
    const showTooltip = (event) => {
      const effect = (Math.exp(Number(row.yi)) - 1) * 100;
      tooltip.innerHTML = `<strong>${cleanSpecies(row.Species)}</strong><span><b>${formatSigned(effect)}</b> no traço observado</span><span>ΔT: ${numberPt.format(Number(row.TempRange))}°C · estágio: ${row.resultado_final}</span><span>Estudo: ${row.ID.replaceAll("_", " ")}</span>`;
      tooltip.hidden = false;
      positionTooltip(event);
      circle.setAttribute("r", String(baseRadius + 2));
    };
    const hideTooltip = () => {
      tooltip.hidden = true;
      circle.setAttribute("r", String(baseRadius));
    };
    circle.addEventListener("pointerenter", showTooltip);
    circle.addEventListener("pointermove", positionTooltip);
    circle.addEventListener("pointerleave", hideTooltip);
  });

  document.querySelector("#chartTitle").textContent = traitInfo.label;
  document.querySelector("#visibleEffects").textContent = filtered.length;
  document.querySelector("#visibleSpecies").textContent = new Set(filtered.map((row) => row.Species)).size;
  document.querySelector("#medianRange").textContent = `${numberPt.format(percentile(xValues, 0.5))}°C`;
  document.querySelector("#chartLoading").hidden = true;
}

function setupExplorer(rows) {
  state.rows = rows;
  const select = document.querySelector("#familySelect");
  const families = [...new Set(rows.map((row) => row.Family).filter(Boolean))].sort();
  families.forEach((family) => {
    const option = document.createElement("option");
    option.value = family;
    option.textContent = family;
    select.append(option);
  });

  document.querySelectorAll("[data-trait]").forEach((button) => {
    button.addEventListener("click", () => {
      state.trait = button.dataset.trait;
      document.querySelectorAll("[data-trait]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      drawChart();
    });
  });

  document.querySelectorAll("[data-trait-card]").forEach((card) => {
    card.addEventListener("click", () => {
      const target = document.querySelector(`[data-trait="${card.dataset.traitCard}"]`);
      target?.click();
      document.querySelector("#dados")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  select.addEventListener("change", () => {
    state.family = select.value;
    drawChart();
  });

  drawChart();
}

async function loadData() {
  try {
    const response = await fetch("metadata.csv");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    setupExplorer(parseCSV(text));
  } catch (error) {
    const loading = document.querySelector("#chartLoading");
    loading.innerHTML = "Não foi possível carregar os dados.<br><small>Abra o site por um servidor local para ativar o explorador.</small>";
    console.error("Falha ao carregar metadata.csv", error);
  }
}

setupReveal();
setupProgress();
setupHeroInteraction();
setupSimulator();
loadData();
