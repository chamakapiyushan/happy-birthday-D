/* =========================================================
   DULASHI'S BIRTHDAY SURPRISE — INTERACTIONS & STATE
   6-Step Dedicated Viewport Flow (100dvh)
   Step 5: Combined Photo (Hero Display) & Hidden Soundtrack
   Step 6: Dedicated WhatsApp Reply with Creative Pre/Post Surprises
   ========================================================= */

(() => {
  "use strict";

  const WHATSAPP_NUMBER = "94771197089";

  const state = {
    currentStep: 1,
    envelopeOpened: false,
    lightsOn: false,
    cakeSliced: false,
    giftOpened: false,
    replySubmitted: false,
    preAnimationRunning: false,
    thankYouShown: false,
    savedWhatsappUrl: "",
    savedRawReply: "",
    musicPlaying: false,
  };

  /* ---------------- Core DOM Elements ---------------- */
  const screens = Array.from(document.querySelectorAll(".screen"));
  const stepDots = Array.from(document.querySelectorAll("[data-step-dot]"));
  const nextButtons = Array.from(document.querySelectorAll(".next-step-btn"));

  const bgMusic = document.getElementById("bg-music");
  const audioToggleBtn = document.getElementById("audio-toggle-btn");
  const audioLabel = audioToggleBtn.querySelector(".audio-label");
  const replayBtn = document.getElementById("replay-btn");

  const lightsOverlay = document.getElementById("lights-overlay");
  const lightsBtn = document.getElementById("lights-btn");
  const step2 = document.getElementById("step-2");

  const envelopeTrigger = document.getElementById("envelope-trigger");

  const cakeStage = document.getElementById("cake-stage");
  const sliceCanvas = document.getElementById("slice-canvas");
  const sliceCtx = sliceCanvas.getContext("2d");
  const cakeInstruction = document.getElementById("cake-instruction");
  const cakeFallbackBtn = document.getElementById("cake-fallback-btn");
  const cakeNextBtn = document.getElementById("cake-next-btn");

  const portraitParticlesCanvas = document.getElementById("portrait-particles");
  const portraitParticlesCtx = portraitParticlesCanvas.getContext("2d");

  const surpriseBoxStage = document.getElementById("surprise-box-stage");
  const giftTriggerBtn = document.getElementById("gift-trigger-btn");
  const photoSoundtrackStage = document.getElementById("photo-soundtrack-stage");

  const replyForm = document.getElementById("reply-form");
  const replyInput = document.getElementById("reply-input");
  const replyChips = Array.from(document.querySelectorAll(".reply-chip"));

  const sendingOverlay = document.getElementById("sending-overlay");
  const glideWhatsappBtn = document.getElementById("glide-whatsapp-btn");
  const thankyouOverlay = document.getElementById("thankyou-overlay");
  const thankyouQuote = document.getElementById("thankyou-quote");
  const whatsappFallbackLink = document.getElementById("whatsapp-fallback-link");
  const thankyouCloseBtn = document.getElementById("thankyou-close-btn");

  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");

  const heartsCanvas = document.getElementById("hearts-canvas");
  const heartsCtx = heartsCanvas.getContext("2d");

  /* ---------------- Screen Navigation ---------------- */
  function goToStep(stepNumber) {
    state.currentStep = stepNumber;

    screens.forEach((screen) => {
      const isTarget = Number(screen.dataset.step) === stepNumber;
      screen.classList.toggle("is-active", isTarget);
    });

    stepDots.forEach((dot) => {
      const dotStep = Number(dot.dataset.stepDot);
      dot.classList.toggle("is-active", dotStep === stepNumber);
      dot.classList.toggle("is-done", dotStep < stepNumber);
    });

    // Lights overlay visibility for Step 2
    if (stepNumber === 2 && !state.lightsOn) {
      lightsOverlay.classList.remove("is-hidden", "is-lit");
      lightsOverlay.setAttribute("aria-hidden", "false");
    } else if (stepNumber !== 2) {
      lightsOverlay.classList.add("is-hidden");
      lightsOverlay.setAttribute("aria-hidden", "true");
    }

    // Step 5: Ambient sparks around Dulashi's portrait (if revealed)
    if (stepNumber === 5 && state.giftOpened) {
      startPortraitParticles();
    } else if (stepNumber !== 5) {
      stopPortraitParticles();
    }
  }

  nextButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetStep = Number(btn.dataset.next);
      if (targetStep) goToStep(targetStep);
    });
  });

  /* ---------------- Step 1: Envelope Click ---------------- */
  envelopeTrigger.addEventListener("click", () => {
    if (state.envelopeOpened) return;
    state.envelopeOpened = true;
    envelopeTrigger.classList.add("is-open");

    window.setTimeout(() => {
      goToStep(2);
    }, 1050);
  });

  /* ---------------- Step 2: Turn On The Lights ---------------- */
  lightsBtn.addEventListener("click", () => {
    if (state.lightsOn) return;
    state.lightsOn = true;
    lightsOverlay.classList.add("is-lit");
    lightsOverlay.setAttribute("aria-hidden", "true");
    step2.classList.add("is-revealed");
    launchConfetti(55);
  });

  /* ---------------- Step 3: Drag / Swipe Cake Cutting ---------------- */
  let isDrawingSlice = false;
  let slicePoints = [];

  function getCanvasPoint(evt) {
    const rect = sliceCanvas.getBoundingClientRect();
    const scaleX = sliceCanvas.width / rect.width;
    const scaleY = sliceCanvas.height / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY,
    };
  }

  function drawSliceTrail() {
    sliceCtx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    if (slicePoints.length < 2) return;

    sliceCtx.save();
    sliceCtx.lineCap = "round";
    sliceCtx.lineJoin = "round";
    sliceCtx.strokeStyle = "rgba(246, 225, 195, 0.9)";
    sliceCtx.lineWidth = 4;
    sliceCtx.shadowColor = "rgba(223, 184, 129, 0.95)";
    sliceCtx.shadowBlur = 12;

    sliceCtx.beginPath();
    sliceCtx.moveTo(slicePoints[0].x, slicePoints[0].y);
    for (let i = 1; i < slicePoints.length; i += 1) {
      sliceCtx.lineTo(slicePoints[i].x, slicePoints[i].y);
    }
    sliceCtx.stroke();
    sliceCtx.restore();
  }

  function completeCakeSlice() {
    if (state.cakeSliced) return;
    state.cakeSliced = true;
    isDrawingSlice = false;

    cakeStage.classList.add("is-sliced");
    cakeInstruction.textContent = "Yay! The first slice is yours, Dulashi 🍰";
    cakeFallbackBtn.classList.add("is-hidden");
    cakeNextBtn.classList.remove("is-hidden");

    launchConfetti(65);

    window.setTimeout(() => {
      sliceCtx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    }, 650);
  }

  cakeStage.addEventListener("pointerdown", (evt) => {
    if (state.cakeSliced) return;
    isDrawingSlice = true;
    slicePoints = [getCanvasPoint(evt)];
    cakeStage.setPointerCapture(evt.pointerId);
  });

  cakeStage.addEventListener("pointermove", (evt) => {
    if (!isDrawingSlice || state.cakeSliced) return;
    const pt = getCanvasPoint(evt);
    slicePoints.push(pt);
    drawSliceTrail();

    const start = slicePoints[0];
    const diagonalSpan = Math.hypot(pt.x - start.x, pt.y - start.y);

    if (diagonalSpan >= 90) {
      completeCakeSlice();
    }
  });

  function stopSliceStroke() {
    if (!isDrawingSlice || state.cakeSliced) return;
    isDrawingSlice = false;
    slicePoints = [];
    sliceCtx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
  }

  cakeStage.addEventListener("pointerup", stopSliceStroke);
  cakeStage.addEventListener("pointercancel", stopSliceStroke);
  cakeFallbackBtn.addEventListener("click", completeCakeSlice);

  /* ---------------- Portrait Ambient Glow Sparks ---------------- */
  let ambientSparks = [];
  let sparksFrameId = null;
  let sparksActive = false;

  function resizePortraitParticles() {
    const rect = portraitParticlesCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    portraitParticlesCanvas.width = rect.width;
    portraitParticlesCanvas.height = rect.height;
  }

  function startPortraitParticles() {
    sparksActive = true;
    resizePortraitParticles();
    ambientSparks = Array.from({ length: 30 }, () => ({
      x: Math.random() * (portraitParticlesCanvas.width || 360),
      y: Math.random() * (portraitParticlesCanvas.height || 460),
      r: 1.5 + Math.random() * 3,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.3 - Math.random() * 0.6,
      alpha: 0.35 + Math.random() * 0.6,
      color: Math.random() < 0.55 ? "#f6e1c3" : "#e88ca5",
    }));

    if (!sparksFrameId) {
      sparksFrameId = window.requestAnimationFrame(tickPortraitParticles);
    }
  }

  function stopPortraitParticles() {
    sparksActive = false;
    if (sparksFrameId) {
      window.cancelAnimationFrame(sparksFrameId);
      sparksFrameId = null;
    }
    portraitParticlesCtx.clearRect(0, 0, portraitParticlesCanvas.width, portraitParticlesCanvas.height);
  }

  function tickPortraitParticles() {
    if (!sparksActive) return;
    const w = portraitParticlesCanvas.width;
    const h = portraitParticlesCanvas.height;
    portraitParticlesCtx.clearRect(0, 0, w, h);

    ambientSparks.forEach((s) => {
      s.x += s.vx;
      s.y += s.vy;
      if (s.y < -10) {
        s.y = h + 10;
        s.x = Math.random() * w;
      }

      portraitParticlesCtx.save();
      portraitParticlesCtx.globalAlpha = s.alpha;
      portraitParticlesCtx.fillStyle = s.color;
      portraitParticlesCtx.shadowColor = s.color;
      portraitParticlesCtx.shadowBlur = 12;
      portraitParticlesCtx.beginPath();
      portraitParticlesCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      portraitParticlesCtx.fill();
      portraitParticlesCtx.restore();
    });

    sparksFrameId = window.requestAnimationFrame(tickPortraitParticles);
  }

  window.addEventListener("resize", () => {
    if (sparksActive) resizePortraitParticles();
  });

  /* ---------------- Step 5: Combined Photo & Hidden Soundtrack ---------------- */
  function syncAudioUI() {
    audioToggleBtn.classList.remove("is-hidden");
    audioToggleBtn.classList.toggle("is-playing", state.musicPlaying);
    audioToggleBtn.setAttribute("aria-pressed", String(state.musicPlaying));
    audioLabel.textContent = state.musicPlaying ? "Music On" : "Music Off";
  }

  function toggleMusic(forcePlay) {
    const shouldPlay = typeof forcePlay === "boolean" ? forcePlay : !state.musicPlaying;

    if (shouldPlay) {
      const playPromise = bgMusic.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            state.musicPlaying = true;
            syncAudioUI();
          })
          .catch(() => {
            state.musicPlaying = false;
            syncAudioUI();
          });
      } else {
        state.musicPlaying = true;
        syncAudioUI();
      }
    } else {
      bgMusic.pause();
      state.musicPlaying = false;
      syncAudioUI();
    }
  }

  giftTriggerBtn.addEventListener("click", () => {
    if (state.giftOpened) return;
    state.giftOpened = true;

    giftTriggerBtn.classList.add("is-opened");
    toggleMusic(true);
    launchConfetti(110);

    window.setTimeout(() => {
      surpriseBoxStage.classList.add("is-dismissed");
      photoSoundtrackStage.classList.remove("is-collapsed");
      photoSoundtrackStage.classList.add("is-entering");

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          photoSoundtrackStage.classList.remove("is-entering");
          photoSoundtrackStage.classList.add("is-popping");
          startPortraitParticles();
        });
      });
    }, 480);
  });

  audioToggleBtn.addEventListener("click", () => toggleMusic());

  /* ---------------- Step 6: WhatsApp Reply & Pre/Post Surprises ---------------- */
  replyChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      replyInput.value = chip.dataset.chip || "";
      replyInput.focus();
    });
  });

  function showSendingAnimation() {
    sendingOverlay.classList.remove("is-hidden");
    sendingOverlay.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => {
      sendingOverlay.classList.add("is-visible");
    });
  }

  function hideSendingAnimation() {
    sendingOverlay.classList.remove("is-visible");
    sendingOverlay.setAttribute("aria-hidden", "true");
    window.setTimeout(() => {
      sendingOverlay.classList.add("is-hidden");
    }, 320);
  }

  if (glideWhatsappBtn) {
    glideWhatsappBtn.addEventListener("click", () => {
      state.preAnimationRunning = false;
      hideSendingAnimation();
    });
  }

  replyForm.addEventListener("submit", (evt) => {
    evt.preventDefault();
    const rawReply = replyInput.value.trim();
    if (!rawReply) {
      replyInput.focus();
      return;
    }

    state.savedRawReply = rawReply;
    state.replySubmitted = true;
    state.preAnimationRunning = true;
    state.thankYouShown = false;

    const formattedMessage =
      `Happy Birthday Surprise Reply 🎂💕\n` +
      `From: Dulashi (Dec 12)\n\n` +
      `"${rawReply}"`;

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedMessage)}`;
    state.savedWhatsappUrl = whatsappUrl;

    thankyouQuote.textContent = `“${rawReply}”`;
    whatsappFallbackLink.href = whatsappUrl;
    if (glideWhatsappBtn) {
      glideWhatsappBtn.href = whatsappUrl;
    }

    // Surprise #1 (Pre-WhatsApp - No loading bar):
    // Multi-stage creative animation: note lifts → folds to heart → swirls on arc → dove ascends
    showSendingAnimation();
    launchConfetti(45);

    // Drive the 4-stage CSS animation sequence via JS class toggling
    (function runMultiStage() {
      const overlay = document.getElementById('sending-overlay');
      if (!overlay) return;
      const stages = overlay.querySelectorAll('.ms-stage');
      stages.forEach(s => s.classList.remove('ms-active'));

      // Stage 1: note lifts (0ms)
      if (stages[0]) stages[0].classList.add('ms-active');
      // Stage 2: heart-ribbon fold (750ms)
      window.setTimeout(() => {
        if (!state.preAnimationRunning) return;
        stages.forEach(s => s.classList.remove('ms-active'));
        if (stages[1]) stages[1].classList.add('ms-active');
      }, 750);
      // Stage 3: swirl on arc (1450ms)
      window.setTimeout(() => {
        if (!state.preAnimationRunning) return;
        stages.forEach(s => s.classList.remove('ms-active'));
        if (stages[2]) stages[2].classList.add('ms-active');
      }, 1450);
      // Stage 4: dove ascends (2400ms)
      window.setTimeout(() => {
        if (!state.preAnimationRunning) return;
        stages.forEach(s => s.classList.remove('ms-active'));
        if (stages[3]) stages[3].classList.add('ms-active');
      }, 2400);
    })();

    // Launch WhatsApp after multi-stage animation completes (~3s)
    window.setTimeout(() => {
      if (state.preAnimationRunning) {
        state.preAnimationRunning = false;
        hideSendingAnimation();
        // Mobile popup resilience: window.open in setTimeout can be blocked on iOS Safari/Android.
        // Attempt window.open first; fallback to location.href if blocked.
        let win = null;
        try {
          win = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        } catch (err) {
          win = null;
        }
        if (!win || win.closed || typeof win.closed === "undefined") {
          window.location.href = whatsappUrl;
        }
      }
    }, 3000);
  });

  /* Surprise #2: Multi-layered Gratitude Reveal when she returns to website */
  function handleReturnToSite() {
    if (state.replySubmitted && !state.preAnimationRunning && !state.thankYouShown) {
      showThankYouAnimation();
    }
  }

  window.addEventListener("focus", handleReturnToSite);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      handleReturnToSite();
    }
  });

  thankyouCloseBtn.addEventListener("click", () => {
    hideThankYouAnimation();
  });

  /* ---------------- Replay Flow ---------------- */
  replayBtn.addEventListener("click", () => {
    state.envelopeOpened = false;
    state.lightsOn = false;
    state.cakeSliced = false;
    state.giftOpened = false;
    state.replySubmitted = false;
    state.preAnimationRunning = false;
    state.thankYouShown = false;
    state.savedWhatsappUrl = "";
    state.savedRawReply = "";

    envelopeTrigger.classList.remove("is-open");
    lightsOverlay.classList.add("is-hidden");
    lightsOverlay.classList.remove("is-lit");
    lightsOverlay.setAttribute("aria-hidden", "true");
    step2.classList.remove("is-revealed");

    cakeStage.classList.remove("is-sliced");
    cakeInstruction.textContent = "Drag or swipe across the cake to make a slice!";
    cakeFallbackBtn.classList.remove("is-hidden");
    cakeNextBtn.classList.add("is-hidden");
    sliceCtx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);

    giftTriggerBtn.classList.remove("is-opened");
    surpriseBoxStage.classList.remove("is-dismissed");
    photoSoundtrackStage.classList.add("is-collapsed");
    photoSoundtrackStage.classList.remove("is-entering", "is-popping");
    stopPortraitParticles();

    replyInput.value = "";
    hideSendingAnimation();
    hideThankYouAnimation();
    goToStep(1);
  });

  /* ---------------- Velvet Rose & Champagne Confetti Engine ---------------- */
  const paletteColors = ["#c97b89", "#dfb881", "#f6e1c3", "#f5dce0", "#a45163", "#e6b89c"];
  let particles = [];
  let confettiFrameId = null;

  function resizeConfettiCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeConfettiCanvas);
  resizeConfettiCanvas();

  function launchConfetti(count = 60) {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * confettiCanvas.width,
        y: -15 - Math.random() * 120,
        size: 6 + Math.random() * 7,
        vx: (Math.random() - 0.5) * 3.4,
        vy: 2.2 + Math.random() * 3.2,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.14,
        color: paletteColors[Math.floor(Math.random() * paletteColors.length)],
        alpha: 0.95,
      });
    }

    if (!confettiFrameId) {
      confettiFrameId = window.requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    particles = particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      p.vy += 0.03;

      if (p.y > confettiCanvas.height + 20) return false;

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.globalAlpha = p.alpha;
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      confettiCtx.restore();
      return true;
    });

    if (particles.length > 0) {
      confettiFrameId = window.requestAnimationFrame(tickConfetti);
    } else {
      confettiFrameId = null;
    }
  }

  /* ---------------- Multi-Layered Gratitude Atmosphere: Lanterns, Hearts & Shimmering Gold Dust ---------------- */
  let ambientEntities = [];
  let heartsFrameId = null;
  let heartsActive = false;

  function resizeHeartsCanvas() {
    heartsCanvas.width = window.innerWidth;
    heartsCanvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeHeartsCanvas);
  resizeHeartsCanvas();

  function spawnDriftingEntity(randomY = false) {
    const roll = Math.random();
    let type = "heart";
    if (roll < 0.38) {
      type = "lantern";
    } else if (roll < 0.65) {
      type = "heart";
    } else {
      type = "gold_dust";
    }

    const startY = randomY
      ? Math.random() * heartsCanvas.height
      : heartsCanvas.height + 30 + Math.random() * 70;

    if (type === "lantern") {
      return {
        type: "lantern",
        x: Math.random() * heartsCanvas.width,
        y: startY,
        w: 16 + Math.random() * 14,
        h: 22 + Math.random() * 18,
        vy: 0.65 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.45,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.015 + Math.random() * 0.02,
        alpha: 0.5 + Math.random() * 0.45,
        color: Math.random() < 0.6 ? "rgba(246, 216, 168, 0.9)" : "rgba(235, 175, 150, 0.9)",
      };
    } else if (type === "heart") {
      return {
        type: "heart",
        x: Math.random() * heartsCanvas.width,
        y: startY,
        size: 13 + Math.random() * 18,
        vy: 0.9 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.7,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.02 + Math.random() * 0.03,
        alpha: 0.45 + Math.random() * 0.5,
        color: ["#e88ca5", "#c97b89", "#f5dce0", "#dfb881"][Math.floor(Math.random() * 4)],
      };
    } else {
      // Shimmering gold dust
      return {
        type: "gold_dust",
        x: Math.random() * heartsCanvas.width,
        y: startY,
        size: 2.2 + Math.random() * 4.2,
        vy: 0.75 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.6,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.03 + Math.random() * 0.04,
        alpha: 0.5 + Math.random() * 0.5,
        color: "#f6e1c3",
      };
    }
  }

  function drawHeartShape(ctx, x, y, size) {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(x, y + topCurveHeight);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight) / 1.4, x, y + size);
    ctx.bezierCurveTo(x, y + (size + topCurveHeight) / 1.4, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
    ctx.closePath();
    ctx.fill();
  }

  function drawLantern(ctx, x, y, w, h) {
    ctx.save();
    // Warm outer glow
    ctx.beginPath();
    ctx.ellipse(x, y, w * 1.4, h * 1.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(223, 184, 129, 0.18)";
    ctx.fill();

    // Lantern body
    ctx.beginPath();
    const r = 5;
    ctx.moveTo(x - w / 2 + r, y - h / 2);
    ctx.lineTo(x + w / 2 - r, y - h / 2);
    ctx.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
    ctx.lineTo(x + w / 2, y + h / 2 - r);
    ctx.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2);
    ctx.lineTo(x - w / 2 + r, y + h / 2);
    ctx.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r);
    ctx.lineTo(x - w / 2, y - h / 2 + r);
    ctx.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
    ctx.closePath();
    ctx.fill();

    // Warm candle flame inside
    ctx.beginPath();
    ctx.ellipse(x, y + h * 0.16, w * 0.22, h * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 250, 230, 0.95)";
    ctx.shadowColor = "#fadb96";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();
  }

  function tickAtmosphere() {
    if (!heartsActive) return;

    heartsCtx.clearRect(0, 0, heartsCanvas.width, heartsCanvas.height);

    if (ambientEntities.length < 56) {
      ambientEntities.push(spawnDriftingEntity(false));
    }

    ambientEntities = ambientEntities.filter((item) => {
      item.wobblePhase += item.wobbleSpeed;
      item.x += item.vx + Math.sin(item.wobblePhase) * 0.65;
      item.y -= item.vy;

      if (item.y < -60) return false;

      heartsCtx.save();
      heartsCtx.globalAlpha = item.alpha;
      heartsCtx.fillStyle = item.color;
      heartsCtx.shadowColor = item.color;

      if (item.type === "lantern") {
        heartsCtx.shadowBlur = 16;
        drawLantern(heartsCtx, item.x, item.y, item.w, item.h);
      } else if (item.type === "heart") {
        heartsCtx.shadowBlur = 15;
        drawHeartShape(heartsCtx, item.x, item.y, item.size);
      } else {
        // Gold dust sparkle
        heartsCtx.shadowBlur = 10;
        heartsCtx.beginPath();
        heartsCtx.arc(item.x, item.y, item.size, 0, Math.PI * 2);
        heartsCtx.fill();
      }

      heartsCtx.restore();
      return true;
    });

    heartsFrameId = window.requestAnimationFrame(tickAtmosphere);
  }

  function showThankYouAnimation() {
    state.thankYouShown = true;
    thankyouOverlay.classList.remove("is-hidden");
    thankyouOverlay.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => {
      thankyouOverlay.classList.add("is-visible");
    });

    launchConfetti(90);

    heartsActive = true;
    ambientEntities = Array.from({ length: 42 }, () => spawnDriftingEntity(true));
    if (!heartsFrameId) {
      heartsFrameId = window.requestAnimationFrame(tickAtmosphere);
    }
  }

  function hideThankYouAnimation() {
    heartsActive = false;
    if (heartsFrameId) {
      window.cancelAnimationFrame(heartsFrameId);
      heartsFrameId = null;
    }
    thankyouOverlay.classList.remove("is-visible");
    thankyouOverlay.setAttribute("aria-hidden", "true");
    window.setTimeout(() => {
      if (!heartsActive) {
        thankyouOverlay.classList.add("is-hidden");
        heartsCtx.clearRect(0, 0, heartsCanvas.width, heartsCanvas.height);
      }
    }, 550);
  }
})();
