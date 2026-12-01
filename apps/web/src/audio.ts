/**
 * Procedural Web Audio API celesta / music-box synthesizer.
 * Zero external audio assets; verifies AudioContext.state === "running"
 * so toggle button state always reflects real audio playback.
 */

// Gentle Christmas melody notes (MIDI note numbers & beat durations)
const MELODY: ReadonlyArray<readonly [number, number]> = [
  [67, 1.0], // G4
  [72, 1.0], // C5
  [72, 0.5], // C5
  [74, 0.5], // D5
  [72, 0.5], // C5
  [71, 0.5], // B4
  [69, 1.0], // A4
  [69, 1.0], // A4
  [69, 1.0], // A4
  [74, 1.0], // D5
  [74, 0.5], // D5
  [76, 0.5], // E5
  [74, 0.5], // D5
  [72, 0.5], // C5
  [71, 1.0], // B4
  [67, 1.0], // G4
  [67, 1.0], // G4
  [76, 1.0], // E5
  [76, 0.5], // E5
  [77, 0.5], // F5
  [76, 0.5], // E5
  [74, 0.5], // D5
  [72, 1.0], // C5
  [69, 1.0], // A4
  [67, 0.5], // G4
  [67, 0.5], // G4
  [69, 1.0], // A4
  [74, 1.0], // D5
  [71, 1.0], // B4
  [72, 2.2], // C5
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private schedulerId: number | null = null;
  private noteIndex = 0;
  private nextNoteTime = 0;
  private desiredOn = false;

  public isRunning(): boolean {
    return Boolean(this.desiredOn && this.ctx && this.ctx.state === "running");
  }

  /** Plays a gentle high-octave celesta arpeggio when music box is already active */
  public playStarChimeIfActive(): void {
    if (!this.isRunning() || !this.ctx) return;
    const base = this.ctx.currentTime + 0.02;
    this.playChime(79, base, 0.35);
    this.playChime(84, base + 0.11, 0.55);
  }

  public wantsPlayback(): boolean {
    return this.desiredOn;
  }

  public async toggle(): Promise<boolean> {
    if (this.isRunning()) {
      await this.stop();
      return false;
    }
    return this.start();
  }

  public async start(): Promise<boolean> {
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtor();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.12; // Gentle -18 dBFS ceiling
        this.masterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state !== "running") {
        await this.ctx.resume();
      }

      if (this.ctx.state !== "running") {
        this.desiredOn = false;
        return false;
      }

      this.desiredOn = true;
      this.nextNoteTime = this.ctx.currentTime + 0.06;
      if (this.schedulerId === null) {
        this.schedulerId = window.setInterval(() => this.scheduleNotes(), 120);
      }
      return true;
    } catch {
      this.desiredOn = false;
      return false;
    }
  }

  public async stop(): Promise<void> {
    this.desiredOn = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.ctx.state === "running") {
      try {
        await this.ctx.suspend();
      } catch {
        // Ignore suspend failure
      }
    }
  }

  public async suspendForBackground(): Promise<void> {
    if (!this.desiredOn || !this.ctx) return;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx.state === "running") {
      try {
        await this.ctx.suspend();
      } catch {
        // Ignore
      }
    }
  }

  public async resumeFromBackground(): Promise<boolean> {
    if (!this.desiredOn || !this.ctx) return false;
    try {
      await this.ctx.resume();
      if (this.ctx.state === "running") {
        this.nextNoteTime = this.ctx.currentTime + 0.08;
        if (this.schedulerId === null) {
          this.schedulerId = window.setInterval(
            () => this.scheduleNotes(),
            120
          );
        }
        return true;
      }
    } catch {
      // Browser blocked background-to-foreground resume without fresh gesture
    }
    return false;
  }

  private scheduleNotes(): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== "running") return;

    const beatSeconds = 0.44;
    while (this.nextNoteTime < this.ctx.currentTime + 0.35) {
      const tuple = MELODY[this.noteIndex % MELODY.length]!;
      this.playChime(tuple[0], this.nextNoteTime, tuple[1] * beatSeconds);
      this.nextNoteTime += tuple[1] * beatSeconds;
      this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    }
  }

  private playChime(midi: number, startTime: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    const freq = midiToFreq(midi);

    const oscFundamental = this.ctx.createOscillator();
    const oscOvertone = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    oscFundamental.type = "sine";
    oscFundamental.frequency.setValueAtTime(freq, startTime);

    // Soft music-box bell shimmer overtone
    oscOvertone.type = "triangle";
    oscOvertone.frequency.setValueAtTime(freq * 3, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(0.85, startTime + 0.016);
    noteGain.gain.exponentialRampToValueAtTime(
      0.0008,
      startTime + Math.max(0.65, duration * 1.45)
    );

    oscFundamental.connect(noteGain);
    oscOvertone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    const stopAt = startTime + Math.max(0.7, duration * 1.5);
    oscFundamental.start(startTime);
    oscOvertone.start(startTime);
    oscFundamental.stop(stopAt);
    oscOvertone.stop(stopAt);
  }
}
