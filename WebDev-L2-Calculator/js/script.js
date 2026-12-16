/* ==========================================================================
   CALCORA — Scientific & Research Calculator Engine
   Safe Shunting-Yard Parser (Zero eval()), Trig, Logs, Memory, Hero Canvas
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    history: "calcora_history",
    mode: "calcora_mode"
  };

  const OP_SYMBOLS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
    "^": "^"
  };

  const PRECEDENCE = {
    "+": 1,
    "-": 1,
    "*": 2,
    "/": 2,
    "^": 3
  };

  const RIGHT_ASSOC = new Set(["^"]);

  const FUNCTIONS = new Set([
    "sin", "cos", "tan", "asin", "acos", "atan",
    "log", "ln", "sqrt", "exp", "tenpow", "abs"
  ]);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Safe Storage Helpers
     ------------------------------------------------------------------------ */
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  /* ------------------------------------------------------------------------
     Scientific Tokenizer (Numbers, Operators, Parens, Functions, Constants)
     ------------------------------------------------------------------------ */
  function tokenizeExpression(expr) {
    const rawTokens = [];
    let i = 0;

    while (i < expr.length) {
      const ch = expr[i];
      if (ch === " ") {
        i++;
        continue;
      }

      const prev = rawTokens[rawTokens.length - 1];
      const isUnaryMinus =
        ch === "-" &&
        (rawTokens.length === 0 ||
          (prev && (prev.type === "op" || prev.type === "lparen")));

      if (isUnaryMinus || (ch >= "0" && ch <= "9") || ch === ".") {
        let numStr = "";
        if (isUnaryMinus) {
          numStr += "-";
          i++;
        }
        let dotCount = 0;
        while (i < expr.length && ((expr[i] >= "0" && expr[i] <= "9") || expr[i] === ".")) {
          if (expr[i] === ".") {
            dotCount++;
            if (dotCount > 1) return null;
          }
          numStr += expr[i];
          i++;
        }
        if (numStr === "-" || numStr === "." || numStr === "-.") return null;
        const parsed = parseFloat(numStr);
        if (!Number.isFinite(parsed)) return null;
        rawTokens.push({ type: "num", value: parsed });
        continue;
      }

      if (ch >= "a" && ch <= "z") {
        let word = "";
        while (i < expr.length && expr[i] >= "a" && expr[i] <= "z") {
          word += expr[i];
          i++;
        }
        if (word === "pi") {
          rawTokens.push({ type: "num", value: Math.PI });
        } else if (word === "e") {
          rawTokens.push({ type: "num", value: Math.E });
        } else if (FUNCTIONS.has(word)) {
          rawTokens.push({ type: "func", value: word });
        } else {
          return null;
        }
        continue;
      }

      if (ch === "(") {
        rawTokens.push({ type: "lparen", value: "(" });
        i++;
        continue;
      }

      if (ch === ")") {
        rawTokens.push({ type: "rparen", value: ")" });
        i++;
        continue;
      }

      if ("+-*/^".includes(ch)) {
        rawTokens.push({ type: "op", value: ch });
        i++;
        continue;
      }

      return null;
    }

    // Insert implicit multiplication: 2pi, 2(3), (2)(3), 2sin(30)
    const tokens = [];
    for (let k = 0; k < rawTokens.length; k++) {
      const curr = rawTokens[k];
      const prev = tokens[tokens.length - 1];
      if (prev) {
        const prevEndsValue = prev.type === "num" || prev.type === "rparen";
        const currStartsValue = curr.type === "num" || curr.type === "lparen" || curr.type === "func";
        if (prevEndsValue && currStartsValue) {
          tokens.push({ type: "op", value: "*" });
        }
      }
      tokens.push(curr);
    }

    return tokens;
  }

  function applyScientificFunction(name, val, angleMode) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const toDeg = (rad) => (rad * 180) / Math.PI;

    switch (name) {
      case "sin": {
        const r = angleMode === "DEG" ? toRad(val) : val;
        const out = Math.sin(r);
        return { ok: true, value: Math.abs(out) < 1e-12 ? 0 : out };
      }
      case "cos": {
        const r = angleMode === "DEG" ? toRad(val) : val;
        const out = Math.cos(r);
        return { ok: true, value: Math.abs(out) < 1e-12 ? 0 : out };
      }
      case "tan": {
        const r = angleMode === "DEG" ? toRad(val) : val;
        const c = Math.cos(r);
        if (Math.abs(c) < 1e-12) {
          return { ok: false, error: "Undefined (tan 90°)" };
        }
        const out = Math.tan(r);
        return { ok: true, value: Math.abs(out) < 1e-12 ? 0 : out };
      }
      case "asin": {
        if (val < -1 || val > 1) return { ok: false, error: "Domain error ([-1, 1])" };
        const out = Math.asin(val);
        return { ok: true, value: angleMode === "DEG" ? toDeg(out) : out };
      }
      case "acos": {
        if (val < -1 || val > 1) return { ok: false, error: "Domain error ([-1, 1])" };
        const out = Math.acos(val);
        return { ok: true, value: angleMode === "DEG" ? toDeg(out) : out };
      }
      case "atan": {
        const out = Math.atan(val);
        return { ok: true, value: angleMode === "DEG" ? toDeg(out) : out };
      }
      case "log":
        if (val <= 0) return { ok: false, error: "Logarithm domain error" };
        return { ok: true, value: Math.log10(val) };
      case "ln":
        if (val <= 0) return { ok: false, error: "Logarithm domain error" };
        return { ok: true, value: Math.log(val) };
      case "sqrt":
        if (val < 0) return { ok: false, error: "Invalid square root" };
        return { ok: true, value: Math.sqrt(val) };
      case "exp": {
        const out = Math.exp(val);
        return Number.isFinite(out) ? { ok: true, value: out } : { ok: false, error: "Number out of range" };
      }
      case "tenpow": {
        const out = Math.pow(10, val);
        return Number.isFinite(out) ? { ok: true, value: out } : { ok: false, error: "Number out of range" };
      }
      case "abs":
        return { ok: true, value: Math.abs(val) };
      default:
        return { ok: false, error: "Unknown function" };
    }
  }

  function evaluateExpression(expr, angleMode = "DEG") {
    const tokens = tokenizeExpression(expr);
    if (!tokens || tokens.length === 0) {
      return { ok: false, error: "Invalid expression" };
    }

    // Auto-close unmatched open parentheses for smooth evaluation
    let openCount = 0;
    for (const t of tokens) {
      if (t.type === "lparen") openCount++;
      if (t.type === "rparen") openCount--;
      if (openCount < 0) return { ok: false, error: "Mismatched parentheses" };
    }
    while (openCount > 0) {
      tokens.push({ type: "rparen", value: ")" });
      openCount--;
    }

    // Shunting-Yard: Infix -> RPN
    const outputQueue = [];
    const opStack = [];

    for (const token of tokens) {
      if (token.type === "num") {
        outputQueue.push(token);
      } else if (token.type === "func") {
        opStack.push(token);
      } else if (token.type === "op") {
        while (opStack.length > 0) {
          const top = opStack[opStack.length - 1];
          if (top.type === "func") {
            outputQueue.push(opStack.pop());
          } else if (
            top.type === "op" &&
            ((!RIGHT_ASSOC.has(token.value) && PRECEDENCE[top.value] >= PRECEDENCE[token.value]) ||
              (RIGHT_ASSOC.has(token.value) && PRECEDENCE[top.value] > PRECEDENCE[token.value]))
          ) {
            outputQueue.push(opStack.pop());
          } else {
            break;
          }
        }
        opStack.push(token);
      } else if (token.type === "lparen") {
        opStack.push(token);
      } else if (token.type === "rparen") {
        while (opStack.length > 0 && opStack[opStack.length - 1].type !== "lparen") {
          outputQueue.push(opStack.pop());
        }
        if (opStack.length === 0) {
          return { ok: false, error: "Mismatched parentheses" };
        }
        opStack.pop();
        if (opStack.length > 0 && opStack[opStack.length - 1].type === "func") {
          outputQueue.push(opStack.pop());
        }
      }
    }

    while (opStack.length > 0) {
      const top = opStack.pop();
      if (top.type === "lparen" || top.type === "rparen") {
        return { ok: false, error: "Mismatched parentheses" };
      }
      outputQueue.push(top);
    }

    // Evaluate RPN Stack
    const evalStack = [];
    for (const token of outputQueue) {
      if (token.type === "num") {
        evalStack.push(token.value);
      } else if (token.type === "func") {
        if (evalStack.length < 1) return { ok: false, error: "Invalid expression" };
        const arg = evalStack.pop();
        const fnRes = applyScientificFunction(token.value, arg, angleMode);
        if (!fnRes.ok) return fnRes;
        evalStack.push(fnRes.value);
      } else if (token.type === "op") {
        if (evalStack.length < 2) return { ok: false, error: "Invalid expression" };
        const b = evalStack.pop();
        const a = evalStack.pop();
        let res;

        switch (token.value) {
          case "+":
            res = a + b;
            break;
          case "-":
            res = a - b;
            break;
          case "*":
            res = a * b;
            break;
          case "/":
            if (b === 0) return { ok: false, error: "Cannot divide by zero" };
            res = a / b;
            break;
          case "^":
            res = Math.pow(a, b);
            break;
          default:
            return { ok: false, error: "Invalid operator" };
        }

        if (!Number.isFinite(res)) {
          return { ok: false, error: "Number out of range" };
        }
        evalStack.push(res);
      }
    }

    if (evalStack.length !== 1) {
      return { ok: false, error: "Invalid expression" };
    }

    return { ok: true, value: evalStack[0] };
  }

  function formatNumber(num) {
    if (!Number.isFinite(num)) return "Error";
    const normalized = Object.is(num, -0) || Math.abs(num) < 1e-12 ? 0 : num;
    if (Math.abs(normalized) >= 1e12 || (normalized !== 0 && Math.abs(normalized) < 1e-9)) {
      return normalized.toExponential(6).replace(/\.?0+e/, "e");
    }
    const clean = Number(normalized.toPrecision(12));
    return String(clean);
  }

  function formatPrettyExpression(expr) {
    return expr
      .replace(/tenpow\(/g, "10^(")
      .replace(/pi/g, "π")
      .replace(/sqrt\(/g, "√(")
      .replace(/[+\-*/]/g, (m, offset, str) => {
        if (m === "-" && (offset === 0 || "+-*/^(".includes(str[offset - 1]))) {
          return "-";
        }
        return ` ${OP_SYMBOLS[m]} `;
      });
  }

  /* ------------------------------------------------------------------------
     Subtle Hero Floating Mathematical Symbols Canvas (Drafting Aesthetic)
     ------------------------------------------------------------------------ */
  function initHeroMathCanvas() {
    const canvas = document.getElementById("hero-math-canvas");
    const hero = document.getElementById("home");
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const glyphs = ["π", "∑", "∫", "√", "Δ", "θ", "∞", "λ", "e", "3.1415", "2.718", "cos", "ln", "±"];
    const particles = Array.from({ length: 24 }, (_, i) => ({
      text: glyphs[i % glyphs.length],
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.008,
      vy: -0.007 - Math.random() * 0.01,
      size: 13 + (i % 4) * 3,
      alpha: 0.08 + Math.random() * 0.09
    }));

    let width = 0;
    let height = 0;
    let rafId = null;
    let pointerX = -9999;
    let pointerY = -9999;

    hero.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    });
    hero.addEventListener("pointerleave", () => {
      pointerX = -9999;
      pointerY = -9999;
    });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const baseRgb = "243, 244, 242";
      const accentRgb = "234, 88, 12";

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x = (p.x + p.vx * 0.016 + 1) % 1;
          p.y = (p.y + p.vy * 0.016 + 1) % 1;
        }
        const px = p.x * width;
        const py = p.y * height;
        const dist = Math.hypot(px - pointerX, py - pointerY);
        const boost = dist < 130 ? (1 - dist / 130) * 0.22 : 0;

        ctx.font = `500 ${p.size}px "JetBrains Mono", monospace`;
        ctx.fillStyle = boost > 0.05
          ? `rgba(${accentRgb}, ${p.alpha + boost})`
          : `rgba(${baseRgb}, ${p.alpha})`;
        ctx.fillText(p.text, px, py);
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener("resize", resize);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible && !rafId && !prefersReducedMotion) {
          rafId = requestAnimationFrame(draw);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    draw();
  }

  /* ------------------------------------------------------------------------
     Toast Notification & Optional Key Click Sound
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    const msgEl = document.getElementById("toast-message");
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  let soundEnabled = false;
  let audioCtx = null;
  function playClickSound() {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(160, audioCtx.currentTime + 0.035);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.035);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.04);
  }

  /* ------------------------------------------------------------------------
     Navigation & Reveal
     ------------------------------------------------------------------------ */

  function initNavigation() {
    const navbar = document.getElementById("navbar");
    const menuBtn = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("main section[id], aside[id]");

    window.addEventListener("scroll", () => {
      if (navbar) navbar.classList.toggle("is-scrolled", window.scrollY > 24);
    }, { passive: true });

    function closeDrawer() {
      if (!menuBtn || !drawer) return;
      drawer.classList.remove("is-open");
      menuBtn.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      drawer.setAttribute("aria-hidden", "true");
    }

    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("is-open");
        menuBtn.classList.toggle("is-open", isOpen);
        menuBtn.setAttribute("aria-expanded", String(isOpen));
        drawer.setAttribute("aria-hidden", String(!isOpen));
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        e.preventDefault();
        closeDrawer();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });
      });
    });

    if (sections.length && navLinks.length && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      sections.forEach((sec) => observer.observe(sec));
    }

    const revealEls = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     Calculator State & Scientific Controller
     ------------------------------------------------------------------------ */
  function initCalculator() {
    const calcCard = document.querySelector(".calculator-card");
    const modeButtons = document.querySelectorAll(".mode-btn");
    const expressionEl = document.getElementById("calc-expression");
    const resultEl = document.getElementById("calc-result");
    const keypad = document.getElementById("calc-keypad");
    const sciKeypad = document.getElementById("sci-keypad");
    const angleBtn = document.getElementById("angle-toggle");
    const angleLabel = document.getElementById("angle-label");
    const memBadge = document.getElementById("memory-indicator");
    const copyBtn = document.getElementById("copy-btn");
    const soundBtn = document.getElementById("sound-toggle");
    const soundLabel = document.getElementById("sound-label");
    const historyList = document.getElementById("history-list");
    const clearHistoryBtn = document.getElementById("clear-history-btn");

    if (!expressionEl || !resultEl || !keypad) return;

    let expression = "0";
    let displayResult = "0";
    let lastAnswer = "0";
    let angleMode = "DEG";
    let memoryValue = 0;
    let hasMemory = false;
    let hasEvaluated = false;
    let hasError = false;
    let lastOperator = null;
    let lastOperand = null;
    let history = readStorage(STORAGE_KEYS.history, []);

    function getCurrentOperandBounds() {
      let i = expression.length - 1;
      while (i >= 0 && !"+-*/^(".includes(expression[i])) {
        i--;
      }
      if (i >= 0 && expression[i] === "-" && (i === 0 || "+-*/^(".includes(expression[i - 1]))) {
        return i;
      }
      return i + 1;
    }

    function updateDisplay() {
      expressionEl.textContent = formatPrettyExpression(expression);
      resultEl.textContent = displayResult;
      resultEl.classList.toggle("is-error", hasError);

      resultEl.classList.remove("is-updated");
      void resultEl.offsetWidth;
      resultEl.classList.add("is-updated");
    }

    function updateMemoryBadge() {
      if (!memBadge) return;
      memBadge.hidden = !hasMemory;
    }

    function renderHistory() {
      if (!historyList) return;
      historyList.innerHTML = "";
      if (!history.length) {
        historyList.innerHTML =
          '<li class="history-empty">Completed calculations appear here. Click any entry to reuse it.</li>';
        return;
      }

      history.slice(0, 10).forEach((item) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-item";
        btn.innerHTML = `<span class="history-expr">${item.pretty}</span><span class="history-res">= ${item.result}</span>`;
        btn.addEventListener("click", () => {
          expression = item.raw;
          displayResult = item.result;
          lastAnswer = item.result;
          hasEvaluated = true;
          hasError = false;
          updateDisplay();
          showToast("Loaded calculation from history.");
        });
        li.appendChild(btn);
        historyList.appendChild(li);
      });
    }

    function saveToHistory(rawExpr, resultStr) {
      const entry = {
        raw: rawExpr,
        pretty: formatPrettyExpression(rawExpr),
        result: resultStr
      };
      history.unshift(entry);
      history = history.slice(0, 12);
      writeStorage(STORAGE_KEYS.history, history);
      renderHistory();
    }

    function clearCalculator() {
      expression = "0";
      displayResult = "0";
      hasEvaluated = false;
      hasError = false;
      lastOperator = null;
      lastOperand = null;
      updateDisplay();
    }

    function handleNumberInput(digit) {
      if (hasError) clearCalculator();

      if (hasEvaluated) {
        expression = digit;
        displayResult = digit;
        hasEvaluated = false;
        updateDisplay();
        return;
      }

      const start = getCurrentOperandBounds();
      const currentOp = expression.slice(start);

      if (expression === "0") {
        expression = digit;
      } else if (currentOp === "0") {
        expression = expression.slice(0, start) + digit;
      } else if (currentOp === "-0") {
        expression = expression.slice(0, start) + "-" + digit;
      } else {
        expression += digit;
      }

      const live = evaluateExpression(expression, angleMode);
      displayResult = live.ok ? formatNumber(live.value) : expression.slice(getCurrentOperandBounds());
      updateDisplay();
    }

    function handleDecimalInput() {
      if (hasError) clearCalculator();

      if (hasEvaluated) {
        expression = "0.";
        displayResult = "0.";
        hasEvaluated = false;
        updateDisplay();
        return;
      }

      const lastChar = expression[expression.length - 1];
      if ("+-*/^(".includes(lastChar)) {
        expression += "0.";
        displayResult = "0.";
        updateDisplay();
        return;
      }

      const start = getCurrentOperandBounds();
      const currentOp = expression.slice(start);
      if (currentOp.includes(".")) return;

      expression += ".";
      displayResult = currentOp + ".";
      updateDisplay();
    }

    function handleOperatorInput(op) {
      if (hasError) clearCalculator();

      if (hasEvaluated) {
        expression = displayResult + op;
        hasEvaluated = false;
        updateDisplay();
        return;
      }

      const lastChar = expression[expression.length - 1];
      if ("+-*/^".includes(lastChar)) {
        if (op === "-" && lastChar !== "-") {
          expression += "-";
        } else if (expression.length > 1) {
          while (expression.length > 1 && "+-*/^".includes(expression[expression.length - 1])) {
            expression = expression.slice(0, -1);
          }
          expression += op;
        }
      } else {
        expression += op;
      }

      updateDisplay();
    }

    function handleScientificFunc(fnToken) {
      if (hasError) clearCalculator();
      if (hasEvaluated) {
        expression = `${fnToken}${displayResult})`;
        hasEvaluated = false;
        const live = evaluateExpression(expression, angleMode);
        if (live.ok) displayResult = formatNumber(live.value);
        updateDisplay();
        return;
      }

      if (expression === "0") {
        expression = fnToken;
      } else {
        expression += fnToken;
      }
      updateDisplay();
    }

    function handleConstant(constName) {
      if (hasError) clearCalculator();
      if (hasEvaluated || expression === "0") {
        expression = constName;
        hasEvaluated = false;
      } else {
        expression += constName;
      }
      const live = evaluateExpression(expression, angleMode);
      if (live.ok) displayResult = formatNumber(live.value);
      updateDisplay();
    }

    function handleParenthesis(paren) {
      if (hasError) clearCalculator();
      if (hasEvaluated) {
        expression = paren === "(" ? "(" : `${displayResult})`;
        hasEvaluated = false;
      } else if (expression === "0" && paren === "(") {
        expression = "(";
      } else {
        expression += paren;
      }
      const live = evaluateExpression(expression, angleMode);
      if (live.ok) displayResult = formatNumber(live.value);
      updateDisplay();
    }

    function handleSquare() {
      if (hasError) return;
      if (hasEvaluated) {
        expression = `(${displayResult})^2`;
        hasEvaluated = false;
      } else {
        expression = `(${expression})^2`;
      }
      handleEquals();
    }

    function handleReciprocal() {
      if (hasError) return;
      if (hasEvaluated) {
        expression = `1/(${displayResult})`;
        hasEvaluated = false;
      } else {
        expression = `1/(${expression})`;
      }
      handleEquals();
    }

    function handleFactorial() {
      if (hasError) return;
      const targetExpr = hasEvaluated ? displayResult : expression;
      const evaluated = evaluateExpression(targetExpr, angleMode);
      if (!evaluated.ok) {
        hasError = true;
        displayResult = evaluated.error;
        updateDisplay();
        return;
      }
      const n = evaluated.value;
      if (!Number.isInteger(n) || n < 0) {
        hasError = true;
        displayResult = "Factorial requires integer ≥ 0";
        updateDisplay();
        return;
      }
      if (n > 170) {
        hasError = true;
        displayResult = "Number out of range";
        updateDisplay();
        return;
      }
      let fact = 1;
      for (let i = 2; i <= n; i++) fact *= i;
      const formatted = formatNumber(fact);
      saveToHistory(`${n}!`, formatted);
      expression = String(n);
      displayResult = formatted;
      lastAnswer = formatted;
      hasEvaluated = true;
      updateDisplay();
    }

    function handlePercent() {
      if (hasError) return;
      const start = getCurrentOperandBounds();
      const operandStr = expression.slice(start);
      const val = parseFloat(operandStr);
      if (!Number.isFinite(val)) return;

      const pct = formatNumber(val / 100);
      expression = expression.slice(0, start) + pct;
      const live = evaluateExpression(expression, angleMode);
      displayResult = live.ok ? formatNumber(live.value) : pct;
      hasEvaluated = false;
      updateDisplay();
    }

    function handleToggleSign() {
      if (hasError) return;
      if (hasEvaluated) {
        const val = parseFloat(displayResult);
        if (!Number.isFinite(val) || val === 0) return;
        const toggled = formatNumber(-val);
        expression = toggled;
        displayResult = toggled;
        updateDisplay();
        return;
      }

      const start = getCurrentOperandBounds();
      const operandStr = expression.slice(start);
      if (!operandStr || operandStr === "0") return;

      if (operandStr.startsWith("-")) {
        expression = expression.slice(0, start) + operandStr.slice(1);
      } else {
        expression = expression.slice(0, start) + "-" + operandStr;
      }

      const live = evaluateExpression(expression, angleMode);
      displayResult = live.ok ? formatNumber(live.value) : expression.slice(getCurrentOperandBounds());
      updateDisplay();
    }

    function deleteLastCharacter() {
      if (hasError || hasEvaluated) {
        clearCalculator();
        return;
      }

      if (expression.length <= 1) {
        expression = "0";
        displayResult = "0";
        updateDisplay();
        return;
      }

      // Delete multi-character function names cleanly if at end
      const fnMatch = expression.match(/(tenpow\(|asin\(|acos\(|atan\(|sqrt\(|sin\(|cos\(|tan\(|log\(|exp\(|abs\(|ln\(|pi)$/);
      if (fnMatch) {
        expression = expression.slice(0, -fnMatch[1].length) || "0";
      } else {
        expression = expression.slice(0, -1);
      }

      if (expression === "-" || expression === "") {
        expression = "0";
      }

      const live = evaluateExpression(expression, angleMode);
      displayResult = live.ok ? formatNumber(live.value) : "0";
      updateDisplay();
    }

    function handleEquals() {
      if (hasError) return;

      if (hasEvaluated && lastOperator && lastOperand !== null) {
        const repeatedExpr = `${displayResult}${lastOperator}${lastOperand}`;
        const res = evaluateExpression(repeatedExpr, angleMode);
        if (!res.ok) {
          hasError = true;
          displayResult = res.error;
          updateDisplay();
          return;
        }
        const formatted = formatNumber(res.value);
        expression = repeatedExpr;
        displayResult = formatted;
        lastAnswer = formatted;
        saveToHistory(repeatedExpr, formatted);
        updateDisplay();
        return;
      }

      const tokens = tokenizeExpression(expression);
      if (tokens && tokens.length >= 3) {
        const maybeOp = tokens[tokens.length - 2];
        const maybeNum = tokens[tokens.length - 1];
        if (maybeOp?.type === "op" && maybeNum?.type === "num") {
          lastOperator = maybeOp.value;
          lastOperand = maybeNum.value;
        }
      }

      const res = evaluateExpression(expression, angleMode);
      if (!res.ok) {
        hasError = true;
        displayResult = res.error;
        updateDisplay();
        return;
      }

      const formatted = formatNumber(res.value);
      saveToHistory(expression, formatted);
      displayResult = formatted;
      lastAnswer = formatted;
      hasEvaluated = true;
      updateDisplay();
    }

    function triggerAction(action, value) {
      playClickSound();
      switch (action) {
        case "number":
          handleNumberInput(value);
          break;
        case "operator":
          handleOperatorInput(value);
          break;
        case "decimal":
          handleDecimalInput();
          break;
        case "equals":
          handleEquals();
          break;
        case "clear":
          clearCalculator();
          break;
        case "delete":
          deleteLastCharacter();
          break;
        case "percent":
          handlePercent();
          break;
        case "sign":
          handleToggleSign();
          break;
        case "func":
          handleScientificFunc(value);
          break;
        case "const":
          handleConstant(value);
          break;
        case "paren":
          handleParenthesis(value);
          break;
        case "square":
          handleSquare();
          break;
        case "reciprocal":
          handleReciprocal();
          break;
        case "factorial":
          handleFactorial();
          break;
        case "ans":
          handleConstant(lastAnswer);
          break;
        case "mem-clear":
          memoryValue = 0;
          hasMemory = false;
          updateMemoryBadge();
          showToast("Memory cleared.");
          break;
        case "mem-recall":
          if (hasMemory) handleConstant(formatNumber(memoryValue));
          break;
        case "mem-add": {
          const val = parseFloat(displayResult);
          if (Number.isFinite(val)) {
            memoryValue += val;
            hasMemory = true;
            updateMemoryBadge();
            showToast(`Added ${formatNumber(val)} to memory.`);
          }
          break;
        }
        case "mem-sub": {
          const val = parseFloat(displayResult);
          if (Number.isFinite(val)) {
            memoryValue -= val;
            hasMemory = true;
            updateMemoryBadge();
            showToast(`Subtracted ${formatNumber(val)} from memory.`);
          }
          break;
        }
        default:
          break;
      }
    }

    function handleKeypadClick(e) {
      const btn = e.target.closest("button.key");
      if (!btn) return;
      triggerAction(btn.dataset.action, btn.dataset.value);
    }

    keypad.addEventListener("click", handleKeypadClick);
    if (sciKeypad) sciKeypad.addEventListener("click", handleKeypadClick);

    function applyCalcMode(mode, notify = false) {
      const isCommerce = mode === "commerce";
      if (calcCard) calcCard.classList.toggle("is-commerce", isCommerce);
      modeButtons.forEach((btn) => {
        const active = btn.dataset.calcMode === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      writeStorage(STORAGE_KEYS.mode, mode);
      if (notify) {
        showToast(isCommerce ? "Switched to Commerce Calculator." : "Switched to Scientific Calculator.");
      }
    }

    const savedMode = readStorage(STORAGE_KEYS.mode, "scientific");
    applyCalcMode(savedMode === "commerce" ? "commerce" : "scientific", false);

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.calcMode === "commerce" ? "commerce" : "scientific";
        applyCalcMode(nextMode, true);
      });
    });

    if (angleBtn && angleLabel) {
      angleBtn.addEventListener("click", () => {
        angleMode = angleMode === "DEG" ? "RAD" : "DEG";
        angleLabel.textContent = angleMode;
        angleBtn.setAttribute("aria-pressed", String(angleMode === "RAD"));
        const live = evaluateExpression(expression, angleMode);
        if (live.ok) {
          displayResult = formatNumber(live.value);
          updateDisplay();
        }
        showToast(`Angle mode set to ${angleMode}.`);
      });
    }

    function flashKeyButton(keyChar) {
      const match = document.querySelector(`button.key[data-key="${CSS.escape(keyChar)}"]`);
      if (!match) return;
      match.classList.add("is-pressed");
      setTimeout(() => match.classList.remove("is-pressed"), 140);
    }

    function handleKeyboardInput(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key;

      if (key >= "0" && key <= "9") {
        e.preventDefault();
        flashKeyButton(key);
        triggerAction("number", key);
      } else if ("+-*/^".includes(key)) {
        e.preventDefault();
        flashKeyButton(key);
        triggerAction("operator", key);
      } else if (key === "(" || key === ")") {
        e.preventDefault();
        flashKeyButton(key);
        triggerAction("paren", key);
      } else if (key === ".") {
        e.preventDefault();
        flashKeyButton(".");
        triggerAction("decimal");
      } else if (key === "%") {
        e.preventDefault();
        flashKeyButton("%");
        triggerAction("percent");
      } else if (key === "Enter" || key === "=") {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === "A" || (activeTag === "BUTTON" && !document.activeElement.classList.contains("key"))) {
          return;
        }
        e.preventDefault();
        flashKeyButton("Enter");
        triggerAction("equals");
      } else if (key === "Backspace") {
        e.preventDefault();
        flashKeyButton("Backspace");
        triggerAction("delete");
      } else if (key === "Escape") {
        e.preventDefault();
        flashKeyButton("Escape");
        triggerAction("clear");
      }
    }

    document.addEventListener("keydown", handleKeyboardInput);

    if (soundBtn && soundLabel) {
      soundBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundBtn.setAttribute("aria-pressed", String(soundEnabled));
        soundLabel.textContent = soundEnabled ? "Sound On" : "Sound Off";
        if (soundEnabled) playClickSound();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (hasError) {
          showToast("Clear the error before copying.");
          return;
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(displayResult);
          } else {
            const ta = document.createElement("textarea");
            ta.value = displayResult;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
          }
          showToast(`Copied ${displayResult} to clipboard.`);
        } catch {
          showToast("Unable to access clipboard.");
        }
      });
    }

    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", () => {
        history = [];
        writeStorage(STORAGE_KEYS.history, []);
        renderHistory();
        showToast("Calculation history cleared.");
      });
    }

    document.querySelectorAll(".formula-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const formula = chip.dataset.formula;
        if (!formula) return;
        hasError = false;
        hasEvaluated = false;
        expression = formula;
        handleEquals();
      });
    });

    renderHistory();
    updateDisplay();
  }

  /* ------------------------------------------------------------------------
     Hero Instrument Live Expression Cycler
     ------------------------------------------------------------------------ */
  function initHeroPreviewCycler() {
    const screen = document.querySelector(".preview-screen");
    const exprEl = document.getElementById("preview-expr");
    const resEl = document.getElementById("preview-res");
    if (!screen || !exprEl || !resEl || prefersReducedMotion) return;

    const samples = [
      { expr: "sin(30) + √(16) × π", res: "13.0663706144" },
      { expr: "2^10 − ln(exp(4))", res: "1020" },
      { expr: "cos(60) × 10^(3)", res: "500" }
    ];
    let idx = 0;

    setInterval(() => {
      idx = (idx + 1) % samples.length;
      screen.classList.add("is-switching");
      setTimeout(() => {
        exprEl.textContent = samples[idx].expr;
        resEl.textContent = samples[idx].res;
        screen.classList.remove("is-switching");
      }, 280);
    }, 4200);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initNavigation();
    initHeroMathCanvas();
    initHeroPreviewCycler();
    initCalculator();
  });
})();
