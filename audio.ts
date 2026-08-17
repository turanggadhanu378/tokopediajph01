// Tokopedia Official Notification Sound Synthesizer (Web Audio API)
// Menghasilkan jingle / nada dering notifikasi resmi Tokopedia yang jernih & ceria

class SoundPlayer {
  private audioCtx: AudioContext | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Mainkan Nada Dering / Notifikasi Masuk Resmi Tokopedia (Login Chime)
   * Pola melodi 4-nada khas Tokopedia yang ceria, jernih, dan berkarakter marimba-bell
   */
  public playTokopediaLoginSound(): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Nada melodi resmi Tokopedia (E5 -> G#5 -> B5 -> E6)
      const notes = [
        { freq: 659.25, time: 0.00, duration: 0.12, gain: 0.30 }, // E5
        { freq: 830.61, time: 0.10, duration: 0.13, gain: 0.35 }, // G#5
        { freq: 987.77, time: 0.21, duration: 0.14, gain: 0.38 }, // B5
        { freq: 1318.51, time: 0.33, duration: 0.50, gain: 0.45 }, // E6 (resolusi akhir cerah)
      ];

      notes.forEach((note) => {
        const noteStart = now + note.time;

        // 1. Oscillator Utama (Sine wave untuk nada bulat & bersih khas marimba)
        const oscPrimary = ctx.createOscillator();
        const gainPrimary = ctx.createGain();

        oscPrimary.type = 'sine';
        oscPrimary.frequency.setValueAtTime(note.freq, noteStart);

        // Envelope nada
        gainPrimary.gain.setValueAtTime(0.001, noteStart);
        gainPrimary.gain.exponentialRampToValueAtTime(note.gain, noteStart + 0.02);
        gainPrimary.gain.exponentialRampToValueAtTime(0.0001, noteStart + note.duration);

        oscPrimary.connect(gainPrimary);
        gainPrimary.connect(ctx.destination);

        oscPrimary.start(noteStart);
        oscPrimary.stop(noteStart + note.duration);

        // 2. Oscillator Harmonis (Triangle untuk kehangatan timbre khas app Toped)
        const oscWarm = ctx.createOscillator();
        const gainWarm = ctx.createGain();

        oscWarm.type = 'triangle';
        oscWarm.frequency.setValueAtTime(note.freq, noteStart);

        gainWarm.gain.setValueAtTime(0.001, noteStart);
        gainWarm.gain.exponentialRampToValueAtTime(note.gain * 0.22, noteStart + 0.015);
        gainWarm.gain.exponentialRampToValueAtTime(0.0001, noteStart + note.duration * 0.7);

        oscWarm.connect(gainWarm);
        gainWarm.connect(ctx.destination);

        oscWarm.start(noteStart);
        oscWarm.stop(noteStart + note.duration);

        // 3. Bell / Chime Sparkle untuk nada terakhir (E6)
        if (note.freq >= 1300) {
          const oscShimmer = ctx.createOscillator();
          const gainShimmer = ctx.createGain();

          oscShimmer.type = 'sine';
          oscShimmer.frequency.setValueAtTime(note.freq * 2, noteStart); // Oktaf lebih tinggi

          gainShimmer.gain.setValueAtTime(0.001, noteStart);
          gainShimmer.gain.exponentialRampToValueAtTime(0.12, noteStart + 0.02);
          gainShimmer.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.4);

          oscShimmer.connect(gainShimmer);
          gainShimmer.connect(ctx.destination);

          oscShimmer.start(noteStart);
          oscShimmer.stop(noteStart + 0.45);
        }
      });
    } catch (e) {
      console.warn('Audio sound could not be played automatically:', e);
    }
  }

  /**
   * Mainkan Nada Notifikasi Pop-up / Pesan
   */
  public playPopupNotification(): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // 2-tone melodic bubble pop chime
      const notes = [
        { freq: 880, time: 0.0, dur: 0.12, gain: 0.35 },
        { freq: 1320, time: 0.09, dur: 0.28, gain: 0.4 },
      ];

      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.time);

        gain.gain.setValueAtTime(0.001, now + n.time);
        gain.gain.exponentialRampToValueAtTime(n.gain, now + n.time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.time);
        osc.stop(now + n.time + n.dur);
      });
    } catch {
      // ignore
    }
  }

  /**
   * Mainkan Nada Saat Tugas Diberikan dari Backend (Tokopedia Task Alert)
   */
  public playTaskNotificationSound(): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Ceria & Tegas: 3-tone ascending alert (C6 -> E6 -> G6)
      const notes = [
        { freq: 1046.5, time: 0.0, dur: 0.1, gain: 0.3 },
        { freq: 1318.51, time: 0.08, dur: 0.12, gain: 0.35 },
        { freq: 1567.98, time: 0.18, dur: 0.35, gain: 0.45 },
      ];

      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.time);

        gain.gain.setValueAtTime(0.001, now + n.time);
        gain.gain.exponentialRampToValueAtTime(n.gain, now + n.time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.time);
        osc.stop(now + n.time + n.dur);
      });
    } catch {
      // ignore
    }
  }
}

export const soundPlayer = new SoundPlayer();
export const playTokopediaLoginSound = () => soundPlayer.playTokopediaLoginSound();
export const playPopupNotification = () => soundPlayer.playPopupNotification();
export const playTaskNotificationSound = () => soundPlayer.playTaskNotificationSound();

