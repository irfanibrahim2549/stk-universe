// HUD, Minimap, Modals (Menu Warung STK, Dialogue, Bag, Quests, Bulletin), and Toasts
import { WARUNG_MENU, formatRupiah, getFoodIconSvg } from '../data/menu.js';
import { WORLD_SIZE, TILE, getZoneAt } from '../data/worldData.js';
import { formatClock, getPhaseLabel } from '../engine/lighting.js';

export class HudManager {
  constructor(callbacks) {
    this.cb = callbacks;
    this.activeCategory = 'Semua';

    // Cache DOM elements
    this.elZoneName = document.getElementById('hud-zone-name');
    this.elZoneSub = document.getElementById('hud-zone-sub');
    this.elMoney = document.getElementById('hud-money');
    this.elPlayerName = document.getElementById('hud-player-name');
    this.elProfileBtn = document.getElementById('btn-open-profile');
    this.elProfileModal = document.getElementById('profile-modal');
    this.elPmZoneLine = document.getElementById('pm-zone-line');
    this.elPmMoney = document.getElementById('pm-money');
    this.elHungerBar = document.getElementById('bar-hunger');
    this.elEnergyBar = document.getElementById('bar-energy');
    this.elMoodBar = document.getElementById('bar-mood');
    this.elHungerVal = document.getElementById('val-hunger');
    this.elEnergyVal = document.getElementById('val-energy');
    this.elMoodVal = document.getElementById('val-mood');
    this.elBuffPill = document.getElementById('hud-buff-pill');
    this.elHomeBtnText = document.getElementById('btn-home-text');

    this.elActivityBanner = document.getElementById('activity-banner');
    this.elActTitle = document.getElementById('act-title');
    this.elActSub = document.getElementById('act-sub');
    this.elActTimer = document.getElementById('act-timer');
    this.elActFill = document.getElementById('act-progress-fill');

    this.elClock = document.getElementById('hud-clock');
    this.elPhaseLabel = document.getElementById('hud-phase-label');
    this.elTimeToggle = document.getElementById('btn-time-toggle');
    this.elSoundToggle = document.getElementById('btn-sound-toggle');
    this.elWeatherToggle = document.getElementById('btn-weather-toggle');
    this.elBagCount = document.getElementById('bag-count');
    this.elQuestCount = document.getElementById('quest-count');

    this.elDialogue = document.getElementById('dialogue-box');
    this.elDlgName = document.getElementById('dlg-name');
    this.elDlgRole = document.getElementById('dlg-role');
    this.elDlgAvatar = document.getElementById('dlg-avatar');
    this.elDlgText = document.getElementById('dlg-text');
    this.elDlgChoices = document.getElementById('dlg-choices');

    this.elMenuModal = document.getElementById('modal-menu');
    this.elMenuList = document.getElementById('menu-grid');
    this.elMenuWallet = document.getElementById('menu-wallet');

    this.elBagModal = document.getElementById('modal-bag');
    this.elBagList = document.getElementById('bag-list');

    this.elQuestModal = document.getElementById('modal-quests');
    this.elQuestList = document.getElementById('quest-list');

    this.elBulletinModal = document.getElementById('modal-bulletin');
    this.elToastStack = document.getElementById('toast-stack');

    this.elWelcome = document.getElementById('welcome-overlay');
    this.elSitBanner = document.getElementById('sit-banner');
    this.elVehicleBanner = document.getElementById('vehicle-banner');
    this.elVehicleBannerText = document.getElementById('vehicle-banner-text');

    this.elFightHud = document.getElementById('fight-hud');
    this.elFP1Hp = document.getElementById('f-p1-hp');
    this.elFP1HpNum = document.getElementById('f-p1-hp-num');
    this.elFP1Sp = document.getElementById('f-p1-sp');
    this.elFAiName = document.getElementById('f-ai-name');
    this.elFAiHp = document.getElementById('f-ai-hp');
    this.elFAiHpNum = document.getElementById('f-ai-hp-num');
    this.elFAiSp = document.getElementById('f-ai-sp');
    this.elFTimer = document.getElementById('f-timer');
    this.elFightResult = document.getElementById('fight-result-actions');
    this.elBtnSpecial = document.getElementById('btn-fight-special');

    this.elPadelHud = document.getElementById('padel-hud');
    this.elPP1Score = document.getElementById('p-p1-score');
    this.elPAiScore = document.getElementById('p-ai-score');
    this.elPAiName = document.getElementById('p-ai-name');
    this.elPadelResult = document.getElementById('padel-result-actions');

    this.elFutsalHud = document.getElementById('futsal-hud');
    this.elFuScoreA = document.getElementById('fu-score-a');
    this.elFuScoreB = document.getElementById('fu-score-b');
    this.elFuClock = document.getElementById('fu-clock');
    this.elFutsalResult = document.getElementById('futsal-result-actions');

    this.elBilliardHud = document.getElementById('billiard-hud');
    this.elBiPotted = document.getElementById('bi-potted');
    this.elBiShots = document.getElementById('bi-shots');
    this.elBilliardResult = document.getElementById('billiard-result-actions');

    this.elRaceHud = document.getElementById('race-hud');
    this.elRaSpeed = document.getElementById('ra-speed');
    this.elRaNitroVal = document.getElementById('ra-nitro-val');
    this.elRaceResult = document.getElementById('race-result-actions');

    this.elBaristaOverlay = document.getElementById('barista-overlay');
    this.elBaTimer = document.getElementById('ba-timer');
    this.elBaServed = document.getElementById('ba-served');
    this.elBaEarned = document.getElementById('ba-earned');
    this.elBaOrderIcon = document.getElementById('ba-order-icon');
    this.elBaOrderName = document.getElementById('ba-order-name');
    this.elBaCustomerAvatar = document.getElementById('ba-customer-avatar');
    this.elBaCustomerName = document.getElementById('ba-customer-name');
    this.elBaCustomerRole = document.getElementById('ba-customer-role');
    this.elBaCustomerLine = document.getElementById('ba-customer-line');
    this.elBaFeedback = document.getElementById('ba-feedback');
    this.elBaButtons = document.getElementById('barista-buttons');

    this.elPhoneOverlay = document.getElementById('phone-overlay');
    this.elPhoneClock = document.getElementById('phone-clock');
    this.elPhoneBody = document.getElementById('phone-body');
    this.activePhoneTab = 'gps';

    this.elGofoodBanner = document.getElementById('gofood-banner');
    this.elGofoodText = document.getElementById('gofood-banner-text');
    this.elGofoodTimer = document.getElementById('gofood-banner-timer');

    this.minimapCard = document.getElementById('minimap-card');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');
    this.minimapBgCanvas = document.createElement('canvas');
    this.minimapBgCtx = this.minimapBgCanvas.getContext('2d');
    this.minimapCacheKey = '';

    // Interactive Full World Map modal (cached static canvas for entry-level perf)
    this.elWorldMapModal = document.getElementById('world-map-modal');
    this.worldMapCanvas = document.getElementById('world-map-canvas');
    this.worldMapCtx = this.worldMapCanvas?.getContext('2d') || null;
    this.worldMapBgCanvas = document.createElement('canvas');
    this.worldMapBgCtx = this.worldMapBgCanvas.getContext('2d');
    this.worldMapBgBuilt = false;
    this.elWorldMapPins = document.getElementById('world-map-pins');
    this.elWorldMapList = document.getElementById('world-map-list');
    this.elWorldMapHover = document.getElementById('world-map-hover');
    this.worldMapHoverCoord = null;
    this.worldMapStateRef = null;
    this.worldMapPinsBuilt = false;

    this.bindControls();
  }

  bindControls() {
    const startBtn = document.getElementById('btn-start-explore');
    const nameInput = document.getElementById('input-player-name');
    const nameErr = document.getElementById('name-error-msg');
    const pvName = document.getElementById('pv-name-label');

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        const val = nameInput.value.trim();
        if (pvName) pvName.textContent = val || 'Nama Kamu';
        if (val && nameErr) nameErr.classList.add('is-hidden');
      });
      nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          startBtn.click();
        }
      });
    }

    startBtn.addEventListener('click', () => {
      const val = nameInput ? nameInput.value.trim() : '';
      if (nameInput && !val) {
        nameErr?.classList.remove('is-hidden');
        nameInput.focus();
        return;
      }
      this.elWelcome.classList.add('is-hidden');
      this.cb.onStartGame(val);
    });

    // Time controls removed — clock always follows live Asia/Jakarta (WIB) time!
    this.elSoundToggle.addEventListener('click', () => this.cb.onToggleSound());
    if (this.elWeatherToggle) {
      this.elWeatherToggle.addEventListener('click', () => this.cb.onCycleWeather());
    }
    this.elProfileBtn?.addEventListener('click', () => this.cb.onToggleProfileModal?.());
    document.querySelectorAll('[data-profile-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-profile-tab');
        document.querySelectorAll('[data-profile-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('pm-panel-status')?.classList.toggle('is-hidden', tab !== 'status');
        document.getElementById('pm-panel-edit')?.classList.toggle('is-hidden', tab !== 'edit');
        if (tab === 'edit') this.cb.onOpenProfileEditTab?.();
      });
    });
    document.getElementById('btn-open-phone')?.addEventListener('click', () => this.cb.onTogglePhone());
    document.getElementById('btn-phone-close')?.addEventListener('click', () => this.closePhone());
    document.getElementById('btn-cancel-gofood')?.addEventListener('click', () => this.cb.onCancelGofood());
    document.getElementById('btn-barista-exit')?.addEventListener('click', () => this.cb.onBaristaExit());

    document.getElementById('btn-billiard-exit')?.addEventListener('click', () => this.cb.onBilliardExit());
    document.getElementById('btn-billiard-return')?.addEventListener('click', () => this.cb.onBilliardExit());
    document.getElementById('btn-billiard-rematch')?.addEventListener('click', () => this.cb.onBilliardRematch());
    document.querySelectorAll('[data-bi-act]').forEach((btn) => {
      btn.addEventListener('click', () => this.cb.onBilliardAction(btn.getAttribute('data-bi-act')));
    });

    document.getElementById('btn-race-exit')?.addEventListener('click', () => this.cb.onRaceExit());
    document.getElementById('btn-race-return')?.addEventListener('click', () => this.cb.onRaceExit());
    document.getElementById('btn-race-rematch')?.addEventListener('click', () => this.cb.onRaceRematch());
    document.querySelectorAll('[data-ra-act]').forEach((btn) => {
      const act = btn.getAttribute('data-ra-act');
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.cb.onRaceVirtualInput(act, true);
      });
      const release = () => this.cb.onRaceVirtualInput(act, false);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    });

    document.querySelectorAll('[data-phone-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.activePhoneTab = tab.getAttribute('data-phone-tab');
        document.querySelectorAll('[data-phone-tab]').forEach((t) => t.classList.toggle('is-active', t === tab));
        this.cb.onRefreshPhone();
      });
    });

    document.getElementById('btn-zoom-in')?.addEventListener('click', () => this.cb.onZoom(0.14));
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => this.cb.onZoom(-0.14));
    document.getElementById('btn-home-warung')?.addEventListener('click', () => this.cb.onTeleportHome());
    document.getElementById('btn-go-psht')?.addEventListener('click', () => this.cb.onTeleportPsht());
    document.getElementById('btn-go-mall')?.addEventListener('click', () => this.cb.onTeleportMall());
    document.getElementById('btn-go-beach')?.addEventListener('click', () => this.cb.onTeleportBeach());
    document.getElementById('btn-go-padel')?.addEventListener('click', () => this.cb.onTeleportPadel());
    document.getElementById('btn-go-futsal')?.addEventListener('click', () => this.cb.onTeleportFutsal());
    document.getElementById('btn-futsal-exit').addEventListener('click', () => this.cb.onFutsalExit());
    document.getElementById('btn-futsal-return').addEventListener('click', () => this.cb.onFutsalExit());
    document.getElementById('btn-futsal-rematch').addEventListener('click', () => this.cb.onFutsalRematch());

    document.querySelectorAll('[data-fu-act]').forEach((btn) => {
      const act = btn.getAttribute('data-fu-act');
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.cb.onFutsalVirtualInput(act, true);
      });
      const release = () => this.cb.onFutsalVirtualInput(act, false);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    });
    document.getElementById('btn-padel-exit').addEventListener('click', () => this.cb.onPadelExit());
    document.getElementById('btn-padel-return').addEventListener('click', () => this.cb.onPadelExit());
    document.getElementById('btn-padel-rematch').addEventListener('click', () => this.cb.onPadelRematch());

    document.querySelectorAll('[data-p-act]').forEach((btn) => {
      const act = btn.getAttribute('data-p-act');
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.cb.onPadelVirtualInput(act, true);
      });
      const release = () => this.cb.onPadelVirtualInput(act, false);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    });
    document.getElementById('btn-exit-vehicle').addEventListener('click', () => this.cb.onExitVehicle());
    document.getElementById('btn-fight-exit').addEventListener('click', () => this.cb.onFightExit());
    document.getElementById('btn-fight-return').addEventListener('click', () => this.cb.onFightExit());
    document.getElementById('btn-fight-rematch').addEventListener('click', () => this.cb.onFightRematch());

    document.querySelectorAll('[data-f-act]').forEach((btn) => {
      const act = btn.getAttribute('data-f-act');
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.cb.onFightVirtualInput(act, true);
      });
      const release = () => this.cb.onFightVirtualInput(act, false);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    });
    document.getElementById('btn-open-bag').addEventListener('click', () => this.cb.onToggleBag());
    document.getElementById('btn-open-quests').addEventListener('click', () => this.cb.onToggleQuests());
    document.getElementById('btn-stand-up').addEventListener('click', () => this.cb.onStandUp());
    document.getElementById('btn-cancel-activity').addEventListener('click', () => this.cb.onCancelActivity());

    // Modal close buttons
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => this.closeAllModals());
    });

    // Click backdrop to close modals
    [this.elMenuModal, this.elBagModal, this.elQuestModal, this.elBulletinModal, this.elWorldMapModal, this.elProfileModal].forEach((modal) => {
      if (!modal) return;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeAllModals();
      });
    });

    // Click or Enter on Minimap opens Interactive Full World Map
    if (this.minimapCard) {
      this.minimapCard.addEventListener('click', () => this.cb.onToggleWorldMap?.());
      this.minimapCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.cb.onToggleWorldMap?.();
        }
      });
    }

    // Hover & Click on Full World Map Canvas to Fast Travel anywhere!
    if (this.worldMapCanvas) {
      const getTileFromEvent = (e) => {
        const rect = this.worldMapCanvas.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        return {
          x: Math.max(1.5, Math.min(WORLD_SIZE - 1.5, nx * WORLD_SIZE)),
          y: Math.max(1.5, Math.min(WORLD_SIZE - 1.5, ny * WORLD_SIZE)),
        };
      };

      this.worldMapCanvas.addEventListener('mousemove', (e) => {
        if (!this.worldMapStateRef) return;
        const pos = getTileFromEvent(e);
        this.worldMapHoverCoord = pos;
        const zone = getZoneAt(pos.x, pos.y);
        if (this.elWorldMapHover) {
          this.elWorldMapHover.textContent = `📍 ${zone.name} (${Math.round(pos.x)}, ${Math.round(pos.y)}) — Klik untuk langsung pindah`;
        }
        this.drawWorldMapFrame(this.worldMapStateRef);
      });

      this.worldMapCanvas.addEventListener('mouseleave', () => {
        this.worldMapHoverCoord = null;
        if (this.elWorldMapHover) {
          this.elWorldMapHover.textContent = 'Arahkan kursor ke peta lalu klik untuk langsung teleport...';
        }
        if (this.worldMapStateRef) this.drawWorldMapFrame(this.worldMapStateRef);
      });

      this.worldMapCanvas.addEventListener('click', (e) => {
        const pos = getTileFromEvent(e);
        this.closeWorldMap();
        this.cb.onWorldMapTeleportCoord?.(pos.x, pos.y);
      });
    }

    // Menu category filters
    document.querySelectorAll('[data-menu-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeCategory = btn.getAttribute('data-menu-cat');
        document.querySelectorAll('[data-menu-cat]').forEach((b) => b.classList.toggle('is-active', b === btn));
        this.cb.onRefreshMenu();
      });
    });
  }

  updateHud(state) {
    // Location info inside Profile Modal
    if (this.elPmZoneLine) {
      this.elPmZoneLine.textContent = `📍 ${state.zone.name}`;
    }
    const elHeroName = document.getElementById('pm-hero-name');
    if (elHeroName) elHeroName.textContent = state.player.name || 'Kamu';

    // Compact Profile Pill + Modal Stats
    const moneyText = formatRupiah(state.money);
    if (this.elMoney) this.elMoney.textContent = moneyText;
    if (this.elPmMoney) this.elPmMoney.textContent = moneyText;
    if (this.elPlayerName) this.elPlayerName.textContent = state.player.name || 'Kamu';
    const hunger = Math.round(state.player.hunger);
    const energy = Math.round(state.player.energy);
    const mood = Math.round(state.player.mood ?? 76);
    if (this.elHungerBar) this.elHungerBar.style.width = `${hunger}%`;
    if (this.elEnergyBar) this.elEnergyBar.style.width = `${energy}%`;
    if (this.elMoodBar) this.elMoodBar.style.width = `${mood}%`;
    if (this.elHungerVal) this.elHungerVal.textContent = `${hunger}%`;
    if (this.elEnergyVal) this.elEnergyVal.textContent = `${energy}%`;
    if (this.elMoodVal) this.elMoodVal.textContent = `${mood}%`;

    // Update Home / Exit Indoor button label
    if (this.elHomeBtnText) {
      this.elHomeBtnText.textContent = state.activeInterior ? 'Keluar ke Kampung' : 'Ke Warung STK';
    }

    // Active Timed Activity Banner!
    if (state.activity) {
      const sec = Math.max(0, Math.ceil(state.activity.remaining));
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      const pct = Math.max(0, Math.min(100, ((state.activity.duration - state.activity.remaining) / state.activity.duration) * 100));
      this.elActivityBanner.classList.remove('is-hidden');
      this.elActTitle.textContent = state.activity.title;
      this.elActSub.textContent = state.activity.subtitle;
      this.elActTimer.textContent = `${mm}:${ss}`;
      this.elActFill.style.width = `${pct.toFixed(1)}%`;
      this.elActFill.style.background = state.activity.accentColor || '#38bdf8';
    } else {
      this.elActivityBanner.classList.add('is-hidden');
    }

    // Active buff pill
    if (state.player.buff && state.player.buff.remaining > 0) {
      this.elBuffPill.classList.remove('is-hidden');
      this.elBuffPill.textContent = `${state.player.buff.label} · ${Math.ceil(state.player.buff.remaining)}d`;
    } else {
      this.elBuffPill.classList.add('is-hidden');
    }

    // Real-time Jakarta Clock (WIB) + live Surabaya weather readout!
    this.elClock.textContent = `${formatClock(state.gameHour)} WIB`;
    const tempTxt = typeof state.weatherTempC === 'number' ? ` · ${Math.round(state.weatherTempC)}°C` : '';
    const condTxt = state.weatherLabel ? ` ${state.weatherLabel}` : '';
    this.elPhaseLabel.textContent = `${getPhaseLabel(state.timePhase)}${tempTxt}${condTxt}`;

    // Sound state
    this.elSoundToggle.classList.toggle('is-muted', !state.soundEnabled);
    this.elSoundToggle.title = state.soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara';

    if (this.elWeatherToggle) {
      const wIcon = state.weather === 'hujan' ? '⛈️' : state.weather === 'mendung' ? '☁️' : '☀️';
      this.elWeatherToggle.textContent = wIcon;
      this.elWeatherToggle.title = `Cuaca: ${state.weather || 'cerah'} (klik untuk ganti)`;
    }

    if (this.elGofoodBanner) {
      if (state.gofood) {
        this.elGofoodBanner.classList.remove('is-hidden');
        const sec = Math.max(0, Math.ceil(state.gofood.remaining));
        this.elGofoodText.textContent = state.gofood.pickedUp
          ? `🛵 Antar ${state.gofood.itemName} → ${state.gofood.targetName}`
          : `🛵 Pickup GRATIS: ${state.gofood.itemName} (di Warung STK)`;
        this.elGofoodTimer.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      } else {
        this.elGofoodBanner.classList.add('is-hidden');
      }
    }

    // Badges
    this.elBagCount.textContent = String(state.inventory.length);
    this.elBagCount.classList.toggle('is-empty', state.inventory.length === 0);

    const activeQuests = Object.values(state.quests).filter((q) => q.status !== 'done').length;
    this.elQuestCount.textContent = String(activeQuests);
    this.elQuestCount.classList.toggle('is-empty', activeQuests === 0);

    // Sit banner (hidden while timed activity banner or driving banner is shown)
    this.elSitBanner.classList.toggle('is-hidden', !state.player.sitting || Boolean(state.activity) || Boolean(state.player.vehicleId));

    // Driving banner with live Fuel Gauge!
    if (state.player.ridingTraffic && !state.activeInterior) {
      this.elVehicleBanner.classList.remove('is-hidden');
      const kindLabel = state.player.ridingTraffic.kind === 'motor' ? 'Motor Warga' : state.player.ridingTraffic.kind === 'angkot' ? 'Angkot' : 'Mobil Warga';
      this.elVehicleBannerText.textContent = `Sedang Nebeng ${kindLabel} · Tekan [F] / [E] untuk turun`;
    } else if (state.player.vehicleId && !state.activeInterior) {
      const v = state.world.vehicles?.find((x) => x.id === state.player.vehicleId);
      const nearPump = state.world.props.find(
        (pr) => pr.action === 'refuel' && Math.hypot(state.player.x - pr.x, state.player.y - pr.y) < 3.4
      );
      this.elVehicleBanner.classList.remove('is-hidden');
      const fuelPct = v ? Math.round(v.fuel ?? 100) : 100;
      this.elVehicleBannerText.textContent = v
        ? nearPump
          ? `${v.name} · BBM ${fuelPct}% · Tekan [E] Isi di ${nearPump.fuelName}!`
          : `${v.name} · BBM ${fuelPct}% · Isi di Pertamina / Shell / BP`
        : 'Sedang berkendara';
    } else {
      this.elVehicleBanner.classList.add('is-hidden');
    }

    // Minimap
    if (this.elFightHud) {
      this.elFightResult.classList.add('is-hidden');
    }
    this.renderMinimap(state);
  }

  setFightMode(active, oppName = '') {
    document.body.classList.toggle('is-fighting', active);
    this.elFightHud.classList.toggle('is-hidden', !active);
    this.elFightResult.classList.add('is-hidden');
    if (oppName) this.elFAiName.textContent = oppName;
  }

  updateFightHud(fight) {
    if (!fight?.p1 || !fight?.ai) return;
    const p1Pct = Math.max(0, Math.min(100, (fight.p1.hp / fight.p1.maxHp) * 100));
    const aiPct = Math.max(0, Math.min(100, (fight.ai.hp / fight.ai.maxHp) * 100));
    this.elFP1Hp.style.width = `${p1Pct}%`;
    this.elFAiHp.style.width = `${aiPct}%`;
    this.elFP1HpNum.textContent = String(Math.ceil(fight.p1.hp));
    this.elFAiHpNum.textContent = String(Math.ceil(fight.ai.hp));
    this.elFP1Sp.style.width = `${Math.round(fight.p1.sp)}%`;
    this.elFAiSp.style.width = `${Math.round(fight.ai.sp)}%`;
    this.elFTimer.textContent = String(Math.ceil(fight.timer)).padStart(2, '0');
    this.elBtnSpecial.classList.toggle('is-ready', fight.p1.sp >= 40);
  }

  updateFightResult(result) {
    this.elFightResult.classList.remove('is-hidden');
  }

  setPadelMode(active, oppName = '') {
    document.body.classList.toggle('is-padel', active);
    this.elPadelHud.classList.toggle('is-hidden', !active);
    this.elPadelResult.classList.add('is-hidden');
    if (oppName) this.elPAiName.textContent = oppName.split(' ')[0].toUpperCase();
  }

  updatePadelHud(padel) {
    if (!padel?.active) return;
    this.elPP1Score.textContent = padel.getScoreLabel(padel.p1Points);
    this.elPAiScore.textContent = padel.getScoreLabel(padel.aiPoints);
  }

  updatePadelResult() {
    this.elPadelResult.classList.remove('is-hidden');
  }

  setFutsalMode(active) {
    document.body.classList.toggle('is-futsal', active);
    this.elFutsalHud.classList.toggle('is-hidden', !active);
    this.elFutsalResult.classList.add('is-hidden');
  }

  updateFutsalHud(futsal) {
    if (!futsal?.active) return;
    this.elFuScoreA.textContent = String(futsal.scoreA);
    this.elFuScoreB.textContent = String(futsal.scoreB);
    const sec = Math.max(0, Math.ceil(futsal.matchClock));
    this.elFuClock.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  updateFutsalResult() {
    this.elFutsalResult.classList.remove('is-hidden');
  }

  setBilliardMode(active) {
    document.body.classList.toggle('is-billiard', active);
    this.elBilliardHud?.classList.toggle('is-hidden', !active);
    this.elBilliardResult?.classList.add('is-hidden');
  }

  updateBilliardHud(billiard) {
    if (!billiard?.active) return;
    if (this.elBiPotted) this.elBiPotted.textContent = `${billiard.pottedCount}/5`;
    if (this.elBiShots) this.elBiShots.textContent = String(billiard.shots);
  }

  updateBilliardResult() {
    this.elBilliardResult?.classList.remove('is-hidden');
  }

  setRaceMode(active) {
    document.body.classList.toggle('is-race', active);
    this.elRaceHud?.classList.toggle('is-hidden', !active);
    this.elRaceResult?.classList.add('is-hidden');
  }

  updateRaceHud(race) {
    if (!race?.active) return;
    if (this.elRaSpeed) this.elRaSpeed.textContent = `${Math.round(race.pSpeed * 0.45)} km/j`;
    if (this.elRaNitroVal) this.elRaNitroVal.textContent = `${Math.round(race.nitro)}%`;
  }

  updateRaceResult() {
    this.elRaceResult?.classList.remove('is-hidden');
  }

  openBarista(recipes) {
    this.closeAllModals();
    if (!this.elBaButtons) return;
    this.elBaButtons.innerHTML = '';
    recipes.forEach((r) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'barista-btn';
      btn.style.flexDirection = 'column';
      btn.style.textAlign = 'center';
      btn.style.justifyContent = 'center';
      btn.style.gap = '4px';
      btn.style.padding = '9px 6px';
      btn.innerHTML = `<span style="font-size:22px">${r.icon}</span><span style="font-size:11px;line-height:1.15">${r.short || r.name}</span>`;
      btn.addEventListener('click', () => this.cb.onBaristaServe(r.id));
      this.elBaButtons.appendChild(btn);
    });
    this.elBaristaOverlay?.classList.remove('is-hidden');
  }

  updateBarista(data) {
    if (!data) return;
    if (this.elBaTimer) this.elBaTimer.textContent = `${data.timeLeft}d`;
    if (this.elBaServed) this.elBaServed.textContent = String(data.served);
    if (this.elBaEarned) this.elBaEarned.textContent = formatRupiah(data.earned);
    if (data.order) {
      if (this.elBaOrderIcon) this.elBaOrderIcon.textContent = data.order.icon;
      if (this.elBaOrderName) this.elBaOrderName.textContent = data.order.name;
    }
    if (data.customer) {
      if (this.elBaCustomerAvatar) {
        this.elBaCustomerAvatar.textContent = data.customer.avatar;
        this.elBaCustomerAvatar.style.background = data.customer.shirt;
      }
      if (this.elBaCustomerName) this.elBaCustomerName.textContent = data.customer.name;
      if (this.elBaCustomerRole) this.elBaCustomerRole.textContent = data.customer.role;
      if (this.elBaCustomerLine) this.elBaCustomerLine.textContent = data.customer.line;
    }
    if (this.elBaFeedback) {
      this.elBaFeedback.textContent = data.feedbackText || 'Pilih minuman/makanan sesuai pesanan!';
      this.elBaFeedback.className = 'ba-feedback' + (data.feedback === 'ok' ? ' is-ok' : data.feedback === 'bad' ? ' is-bad' : '');
    }
  }

  closeBarista() {
    this.elBaristaOverlay?.classList.add('is-hidden');
  }

  openPhone(state, gpsList, beltInfo, outfits) {
    this.closeAllModals();
    this.renderPhone(state, gpsList, beltInfo, outfits);
    this.elPhoneOverlay?.classList.remove('is-hidden');
  }

  closePhone() {
    this.elPhoneOverlay?.classList.add('is-hidden');
  }

  renderPhone(state, gpsList, beltInfo, outfits) {
    if (!this.elPhoneBody) return;
    if (this.elPhoneClock) this.elPhoneClock.textContent = formatClock(state.gameHour);
    this.elPhoneBody.innerHTML = '';

    if (this.activePhoneTab === 'gps') {
      gpsList.forEach((loc) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'phone-gps-btn';
        btn.innerHTML = `<span>${loc.label}</span><span style="color:#38bdf8;font-size:11px">GPS →</span>`;
        btn.addEventListener('click', () => {
          this.closePhone();
          this.cb.onPhoneTeleport(loc.id);
        });
        this.elPhoneBody.appendChild(btn);
      });
    } else if (this.activePhoneTab === 'profil') {
      const card = document.createElement('div');
      card.className = 'phone-profile-card';
      card.innerHTML = `
        <strong style="font-size:15px;color:#fef3c7">Profil Warga Kampung STK</strong>
        <span style="font-size:12px;color:#cbd5e1">Dompet: <b style="color:#4ade80">${formatRupiah(state.money)}</b></span>
        <span style="font-size:12px;color:#cbd5e1">Sabuk PSHT: <b style="color:${beltInfo.color}">${beltInfo.name}</b></span>
        <span style="font-size:12px;color:#cbd5e1">Menang Fight: <b>${state.fightWins || 0}x</b></span>
        <span style="font-size:11px;color:#94a3b8;margin-top:4px">Urutan Rank: Polos → Jambon → Hijau → Putih → Sabuk Mori</span>
        <span style="font-size:11px;color:#34d399;margin-top:4px">✓ Auto-Save Aktif (localStorage)</span>
      `;
      this.elPhoneBody.appendChild(card);
    } else if (this.activePhoneTab === 'outfit') {
      const grid = document.createElement('div');
      grid.className = 'phone-outfit-grid';
      outfits.forEach((o) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `phone-swatch ${state.player.shirt === o.color ? 'is-active' : ''}`;
        btn.innerHTML = `<i class="swatch-dot" style="background:${o.color}"></i><span>${o.label}</span>`;
        btn.addEventListener('click', () => {
          this.cb.onSetOutfit(o.color, o.label);
          this.renderPhone(state, gpsList, beltInfo, outfits);
        });
        grid.appendChild(btn);
      });
      this.elPhoneBody.appendChild(grid);
    } else if (this.activePhoneTab === 'radio') {
      const stations = state.radioStations || [];
      const card = document.createElement('div');
      card.className = 'phone-profile-card';
      card.innerHTML = `
        <strong style="font-size:15px;color:#fef3c7">📻 Radio Dangdut Live FM</strong>
        <span style="font-size:11.5px;color:#cbd5e1">Status: <b>${state.radioOn ? `Live: ${state.radioStationName || 'Dangdut FM'}` : 'Nonaktif'}</b></span>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary';
      btn.textContent = state.radioOn ? '⏸ Matikan Radio' : '▶ Putar Radio Dangdut';
      btn.addEventListener('click', () => {
        this.cb.onToggleRadio();
        this.renderPhone(state, gpsList, beltInfo, outfits);
      });
      card.appendChild(btn);
      this.elPhoneBody.appendChild(card);

      stations.forEach((st) => {
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        const isActive = state.radioOn && state.radioStationUrl === st.url;
        sBtn.className = `phone-gps-btn ${isActive ? 'is-active' : ''}`;
        if (isActive) sBtn.style.borderColor = '#22c55e';
        sBtn.innerHTML = `<span>${isActive ? '🔊 ' : '🎵 '}${st.name}</span><span style="color:#4ade80;font-size:10px">${st.tag}</span>`;
        sBtn.addEventListener('click', () => {
          this.cb.onSelectRadioStation(st);
          this.renderPhone(state, gpsList, beltInfo, outfits);
        });
        this.elPhoneBody.appendChild(sBtn);
      });
    }
  }

  buildStaticMapCanvas(targetCanvas, targetCtx, map, mapW, mapH, size) {
    targetCanvas.width = size;
    targetCanvas.height = size;
    const cellX = size / mapW;
    const cellY = size / mapH;
    targetCtx.clearRect(0, 0, size, size);

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const t = map.tiles[y][x];
        let color = '#4d7c41';
        if (t === TILE.ROAD || t === TILE.ROAD_LINE || t === TILE.ZEBRA) color = '#334155';
        else if (t === TILE.SIDEWALK) color = '#94a3b8';
        else if (t === TILE.PAVING) color = '#a89988';
        else if (t === TILE.PATIO || t === 'wood_a' || t === 'wood_b') color = '#d6be9c';
        else if (t === TILE.LESEHAN) color = '#ea580c';
        else if (t === TILE.WATER) color = '#0284c7';
        else if (t === TILE.COURT) color = '#3f6e4d';
        else if (t === TILE.DIRT || t === 'concrete_a' || t === 'concrete_b') color = '#78716c';
        else if (t === 'carpet_ps') color = '#4338ca';
        else if (t === 'warkop_a' || t === 'warkop_b') color = '#3f3f46';
        else if (t === 'stk_paving_a' || t === 'stk_paving_b') color = '#9ca3af';
        else if (t === 'kitchen_tile') color = '#e2e8f0';
        else if (t === 'sajadah') color = '#059669';
        else if (t === 'marble_a' || t === 'marble_b') color = '#ccebdd';
        else if (t === 'workshop_mat') color = '#334155';
        else if (t === 'psht_floor') color = '#52525b';
        else if (t === 'spbu_floor') color = '#94a3b8';
        else if (t === 'mall_a' || t === 'mall_b') color = '#e2e8f0';
        else if (t === 'ice_rink') color = '#7dd3fc';
        else if (t === 'sand') color = '#f6d98a';
        else if (t === 'ocean') color = '#0284c7';
        else if (t === 'padel') color = '#0ea5e9';
        else if (t === 'futsal') color = '#16a34a';
        else if (t === 'bamboo_a' || t === 'bamboo_b') color = '#b4834b';
        targetCtx.fillStyle = color;
        targetCtx.fillRect(x * cellX, y * cellY, cellX + 0.5, cellY + 0.5);
      }
    }

    // Static Buildings (outdoors)
    for (const b of map.buildings || []) {
      targetCtx.fillStyle =
        b.type === 'warung_stk' || b.type === 'warung_stk_kenjeran'
          ? '#f97316'
          : b.type === 'grand_city'
            ? '#0284c7'
            : b.type === 'gas_station'
              ? b.primary
              : b.roofLight || '#cbd5e1';
      targetCtx.fillRect(b.x * cellX, b.y * cellY, b.w * cellX, b.h * cellY);
      if (size >= 360) {
        targetCtx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        targetCtx.lineWidth = 1;
        targetCtx.strokeRect(b.x * cellX, b.y * cellY, b.w * cellX, b.h * cellY);
      }
    }
  }

  ensureMinimapBgCache(state, map, mapW, mapH, size) {
    const cacheKey = `${state.activeInterior ? state.activeInterior.id : 'outdoor'}:${size}`;
    if (this.minimapCacheKey === cacheKey) return;
    this.minimapCacheKey = cacheKey;
    this.buildStaticMapCanvas(this.minimapBgCanvas, this.minimapBgCtx, map, mapW, mapH, size);
  }

  openWorldMap(state, landmarks) {
    if (!this.elWorldMapModal || !this.worldMapCanvas) return;
    this.closeAllModals();
    this.worldMapStateRef = state;
    this.worldMapHoverCoord = null;

    if (!this.worldMapBgBuilt) {
      this.buildStaticMapCanvas(
        this.worldMapBgCanvas,
        this.worldMapBgCtx,
        state.world,
        WORLD_SIZE,
        WORLD_SIZE,
        this.worldMapCanvas.width
      );
      this.worldMapBgBuilt = true;
    }

    if (!this.worldMapPinsBuilt && this.elWorldMapPins && this.elWorldMapList) {
      this.elWorldMapPins.innerHTML = '';
      this.elWorldMapList.innerHTML = '';

      landmarks.forEach((loc) => {
        // Pin directly on the map
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'world-map-pin';
        pin.style.left = `${(loc.x / WORLD_SIZE) * 100}%`;
        pin.style.top = `${(loc.y / WORLD_SIZE) * 100}%`;
        pin.title = `Teleport ke ${loc.name}`;
        pin.innerHTML = `<span>${loc.icon}</span><span class="pin-text">${loc.name}</span>`;
        pin.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closeWorldMap();
          this.cb.onPhoneTeleport?.(loc.id);
        });
        this.elWorldMapPins.appendChild(pin);

        // Quick-jump sidebar item
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'world-map-loc-btn';
        item.innerHTML = `<span>${loc.icon} ${loc.name}</span><span>Teleport →</span>`;
        item.addEventListener('click', () => {
          this.closeWorldMap();
          this.cb.onPhoneTeleport?.(loc.id);
        });
        this.elWorldMapList.appendChild(item);
      });

      this.worldMapPinsBuilt = true;
    }

    if (this.elWorldMapHover) {
      this.elWorldMapHover.textContent = 'Arahkan kursor ke peta lalu klik untuk langsung teleport...';
    }
    this.drawWorldMapFrame(state);
    this.elWorldMapModal.classList.remove('is-hidden');
  }

  closeWorldMap() {
    this.elWorldMapModal?.classList.add('is-hidden');
    this.worldMapHoverCoord = null;
  }

  drawWorldMapFrame(state) {
    const ctx = this.worldMapCtx;
    if (!ctx || !this.worldMapBgBuilt) return;
    const size = this.worldMapCanvas.width;
    const cell = size / WORLD_SIZE;

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(this.worldMapBgCanvas, 0, 0);

    // Collectibles & key props on outdoor world
    for (const p of state.world.props) {
      if (p.collected) continue;
      if (p.type === 'collectible') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(p.x * cell, p.y * cell, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Outdoor NPCs
    for (const npc of state.npcs) {
      ctx.fillStyle = npc.isCat ? '#fbbf24' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(npc.x * cell, npc.y * cell, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Remote multiplayer players (outdoor)
    if (state.remotePlayersInRoom) {
      for (const rp of state.remotePlayersInRoom) {
        if (rp.room && rp.room !== 'outdoor') continue;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(rp.x * cell, rp.y * cell, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(rp.x * cell, rp.y * cell, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hover target crosshair
    if (this.worldMapHoverCoord) {
      const hx = this.worldMapHoverCoord.x * cell;
      const hy = this.worldMapHoverCoord.y * cell;
      ctx.strokeStyle = 'rgba(255, 247, 237, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Current player marker (if indoors, show exit location on outdoor map)
    const pPos = state.activeInterior?.exitTo || state.player;
    const px = pPos.x * cell;
    const py = pPos.y * cell;
    ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  renderMinimap(state) {
    const ctx = this.minimapCtx;
    const size = this.minimapCanvas.width;
    const map = state.activeInterior || state.world;
    const mapW = state.activeInterior ? map.width : WORLD_SIZE;
    const mapH = state.activeInterior ? map.height : WORLD_SIZE;
    const cellX = size / mapW;
    const cellY = size / mapH;

    this.ensureMinimapBgCache(state, map, mapW, mapH, size);
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(this.minimapBgCanvas, 0, 0);

    // Props highlights (PS stations, doors, coins)
    for (const p of map.props) {
      if (p.collected) continue;
      if (p.type === 'collectible') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(p.x * cellX, p.y * cellY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'ps_station' || p.type === 'playbox_table') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(p.x * cellX - 3, p.y * cellY - 3, 6, 6);
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x * cellX - 3, p.y * cellY - 3, 6, 6);
      } else if (p.type === 'psht_arena_spot') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(p.x * cellX, p.y * cellY, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'door_mat') {
        ctx.fillStyle = p.color || '#f97316';
        ctx.beginPath();
        ctx.arc(p.x * cellX, p.y * cellY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // NPCs
    const npcs = state.activeInterior ? state.activeInterior.npcs : state.npcs;
    for (const npc of npcs) {
      ctx.fillStyle = npc.isCat ? '#fbbf24' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(npc.x * cellX, npc.y * cellY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player pulsing dot
    const px = state.player.x * cellX;
    const py = state.player.y * cellY;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  openDialogue(speaker, dialogueData) {
    this.closeAllModals(false);
    this.elDlgName.textContent = speaker.name;
    this.elDlgRole.textContent = speaker.role || 'Warga Kampung STK';
    this.elDlgAvatar.style.background = speaker.avatarColor || '#f97316';
    this.elDlgAvatar.textContent = speaker.name.slice(0, 2).toUpperCase();
    this.elDlgText.textContent = dialogueData.text;

    this.elDlgChoices.innerHTML = '';
    dialogueData.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = choice.primary ? 'btn-choice is-primary' : 'btn-choice';
      btn.textContent = choice.label;
      btn.addEventListener('click', () => this.cb.onDialogueChoice(speaker, choice.action));
      this.elDlgChoices.appendChild(btn);
    });

    this.elDialogue.classList.remove('is-hidden');
  }

  closeDialogue() {
    this.elDialogue.classList.add('is-hidden');
  }

  openMenuModal(state) {
    this.closeAllModals();
    this.elMenuWallet.textContent = formatRupiah(state.money);
    const filtered =
      this.activeCategory === 'Semua'
        ? WARUNG_MENU
        : WARUNG_MENU.filter((m) => m.category === this.activeCategory);

    this.elMenuList.innerHTML = '';
    filtered.forEach((item) => {
      const canAfford = state.money >= item.price;
      const isGofoodTarget =
        Boolean(state.gofood && !state.gofood.pickedUp && state.gofood.menuId === item.id);
      const card = document.createElement('div');
      card.className = isGofoodTarget ? 'menu-card is-gofood-target' : 'menu-card';
      card.innerHTML = `
        <div class="menu-card-head">
          <div class="menu-icon" style="background:${item.accent}; color:${item.color}">
            ${getFoodIconSvg(item.id)}
          </div>
          <div class="menu-meta">
            <div class="menu-title-row">
              <h4>${item.name}</h4>
              <span class="menu-tag">${isGofoodTarget ? 'ORDER GOFOOD' : item.tag}</span>
            </div>
            <p class="menu-desc">${item.desc}</p>
          </div>
        </div>
        <div class="menu-stats">
          <span>Kenyang +${item.hunger}</span>
          <span>Energi +${item.energy}</span>
          ${item.buff ? `<span class="stat-buff">${item.buff.label}</span>` : ''}
        </div>
        <div class="menu-card-foot">
          <span class="menu-price">${isGofoodTarget ? 'GRATIS (Order)' : formatRupiah(item.price)}</span>
          <div class="menu-actions">
            ${
              isGofoodTarget
                ? `<button type="button" class="btn-pickup-gofood" data-pickup-gofood="${item.id}">🛵 Pickup GoFood</button>`
                : `<button type="button" class="btn-secondary" data-buy-takeaway="${item.id}" ${canAfford ? '' : 'disabled'}>Bungkus</button>
                   <button type="button" class="btn-primary" data-buy-dine="${item.id}" ${canAfford ? '' : 'disabled'}>Makan Sini</button>`
            }
          </div>
        </div>
      `;
      this.elMenuList.appendChild(card);
    });

    this.elMenuList.querySelectorAll('[data-pickup-gofood]').forEach((btn) => {
      btn.addEventListener('click', () => this.cb.onPickupGofood(btn.getAttribute('data-pickup-gofood')));
    });

    this.elMenuList.querySelectorAll('[data-buy-dine]').forEach((btn) => {
      btn.addEventListener('click', () => this.cb.onOrderFood(btn.getAttribute('data-buy-dine'), 'dine'));
    });
    this.elMenuList.querySelectorAll('[data-buy-takeaway]').forEach((btn) => {
      btn.addEventListener('click', () => this.cb.onOrderFood(btn.getAttribute('data-buy-takeaway'), 'bag'));
    });

    this.elMenuModal.classList.remove('is-hidden');
  }

  openBagModal(state) {
    this.closeAllModals();
    this.elBagList.innerHTML = '';

    if (state.inventory.length === 0) {
      this.elBagList.innerHTML = `
        <div class="empty-state">
          <p>Tas makananmu masih kosong.</p>
          <span>Mampir ke <strong>Warung STK</strong> untuk beli makanan atau kopi yang bisa dibungkus!</span>
        </div>
      `;
    } else {
      state.inventory.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'bag-item';
        row.innerHTML = `
          <div class="menu-icon" style="background:${item.accent}; color:${item.color}">
            ${getFoodIconSvg(item.id)}
          </div>
          <div class="bag-info">
            <strong>${item.name}</strong>
            <span>Kenyang +${item.hunger} · Energi +${item.energy}</span>
          </div>
          <button type="button" class="btn-primary" data-eat-idx="${index}">Santap</button>
        `;
        this.elBagList.appendChild(row);
      });

      this.elBagList.querySelectorAll('[data-eat-idx]').forEach((btn) => {
        btn.addEventListener('click', () => this.cb.onConsumeBagItem(Number(btn.getAttribute('data-eat-idx'))));
      });
    }

    this.elBagModal.classList.remove('is-hidden');
  }

  openQuestModal(state) {
    this.closeAllModals();
    this.elQuestList.innerHTML = '';

    const collectiblesFound = state.world.props.filter((p) => p.type === 'collectible' && p.collected).length;
    const collectiblesTotal = state.world.props.filter((p) => p.type === 'collectible').length;

    const list = [
      ...Object.values(state.quests),
      {
        id: 'collectibles',
        title: `Berburu Kupon & Koin Kampung (${collectiblesFound}/${collectiblesTotal})`,
        desc: 'Cari bintang berkilau yang tersembunyi di sekitar Taman, Mushola, Bengkel, dan Lapangan.',
        status: collectiblesFound >= collectiblesTotal ? 'done' : 'active',
        rewardText: 'Hadiah tiap temuan',
      },
    ];

    list.forEach((q) => {
      const card = document.createElement('div');
      card.className = `quest-card ${q.status === 'done' ? 'is-done' : ''}`;
      const statusLabel =
        q.status === 'done' ? 'Selesai' : q.status === 'active' ? 'Berjalan' : 'Tersedia';
      card.innerHTML = `
        <div class="quest-head">
          <h4>${q.title}</h4>
          <span class="quest-status">${statusLabel}</span>
        </div>
        <p>${q.desc}</p>
        <div class="quest-reward">${q.rewardText || `Hadiah ${formatRupiah(q.reward)}`}</div>
      `;
      this.elQuestList.appendChild(card);
    });

    this.elQuestModal.classList.remove('is-hidden');
  }

  openBulletinModal(state) {
    this.closeAllModals();
    const found = state.world.props.filter((p) => p.type === 'collectible' && p.collected).length;
    const total = state.world.props.filter((p) => p.type === 'collectible').length;
    const elCounter = document.getElementById('bulletin-coin-progress');
    if (elCounter) elCounter.textContent = `${found} / ${total} ditemukan`;
    this.elBulletinModal.classList.remove('is-hidden');
  }

  closeAllModals(alsoCloseDialogue = true) {
    this.elMenuModal.classList.add('is-hidden');
    this.elBagModal.classList.add('is-hidden');
    this.elQuestModal.classList.add('is-hidden');
    this.elBulletinModal.classList.add('is-hidden');
    this.elPhoneOverlay?.classList.add('is-hidden');
    this.elBaristaOverlay?.classList.add('is-hidden');
    this.elProfileModal?.classList.add('is-hidden');
    this.closeWorldMap();
    if (alsoCloseDialogue) this.closeDialogue();
  }

  isAnyModalOpen() {
    return (
      !this.elMenuModal.classList.contains('is-hidden') ||
      !this.elBagModal.classList.contains('is-hidden') ||
      !this.elQuestModal.classList.contains('is-hidden') ||
      !this.elBulletinModal.classList.contains('is-hidden') ||
      !this.elDialogue.classList.contains('is-hidden') ||
      (this.elProfileModal && !this.elProfileModal.classList.contains('is-hidden')) ||
      (this.elWorldMapModal && !this.elWorldMapModal.classList.contains('is-hidden')) ||
      (this.elPhoneOverlay && !this.elPhoneOverlay.classList.contains('is-hidden')) ||
      (this.elBaristaOverlay && !this.elBaristaOverlay.classList.contains('is-hidden'))
    );
  }

  showToast(message, accent = 'warm') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${accent}`;
    toast.textContent = message;
    this.elToastStack.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }
}
