// Barista Mini-Game Engine — Bantu Bang Dimas di Belakang Bar STK

export const BARISTA_RECIPES = [
  { id: 'kopi_hitam', name: 'Kopi Hitam Racik STK', color: '#1c1917', icon: '☕', reward: 8000 },
  { id: 'kopi_susu', name: 'Kopi Susu Warkop STK', color: '#78350f', icon: '🥛', reward: 9000 },
  { id: 'indomie', name: 'Indomie Telur Kornet', color: '#dc2626', icon: '🍜', reward: 12000 },
  { id: 'tahu_kocek', name: 'Tahu Kocek Viral', color: '#f59e0b', icon: '🍟', reward: 10000 },
  { id: 'es_teh', name: 'Es Teh Manis Jumbo', color: '#b45309', icon: '🧊', reward: 7000 },
];

export class BaristaGame {
  constructor(sound, onUpdate, onFinish) {
    this.sound = sound;
    this.onUpdate = onUpdate;
    this.onFinish = onFinish;
    this.active = false;
    this.timeLeft = 30;
    this.served = 0;
    this.earned = 0;
    this.order = null;
    this.timerId = null;
  }

  start() {
    this.active = true;
    this.timeLeft = 30;
    this.served = 0;
    this.earned = 0;
    this.pickOrder();
    this.emit();

    if (this.timerId) clearInterval(this.timerId);
    this.timerId = setInterval(() => {
      if (!this.active) return;
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) {
        this.finish();
      } else {
        this.emit();
      }
    }, 1000);
  }

  pickOrder() {
    this.order = BARISTA_RECIPES[Math.floor(Math.random() * BARISTA_RECIPES.length)];
  }

  serve(recipeId) {
    if (!this.active || !this.order) return false;
    if (recipeId === this.order.id) {
      this.served += 1;
      this.earned += this.order.reward;
      if (this.sound) this.sound.playCoin();
      this.pickOrder();
      this.emit();
      return true;
    }
    if (this.sound) this.sound.playClick();
    return false;
  }

  emit() {
    if (this.onUpdate) {
      this.onUpdate({
        timeLeft: this.timeLeft,
        served: this.served,
        earned: this.earned,
        order: this.order,
      });
    }
  }

  finish() {
    this.stop();
    if (this.sound) this.sound.playComplete();
    if (this.onFinish) this.onFinish(this.served, this.earned);
  }

  stop() {
    this.active = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
