/** Synthesised audio for the stories of the audio components: no audio file in the repo. */

/**
 * A short mono WAV, synthesised here so the stories need no audio file: a few tones with pauses,
 * which gives the waveform some shape. 8 kHz, 16 bit.
 */
export function tones(seconds: number, base = 180): Blob {
  const rate = 8000;
  const samples = rate * seconds;
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const text = (offset: number, value: string): void => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i++) {
    const t = i / rate;
    // Phrases of a second and a half with a pause between, each louder in the middle.
    const phrase = t % 2;
    const envelope = phrase < 1.5 ? Math.sin((phrase / 1.5) * Math.PI) : 0;
    const pitch = base + 90 * Math.floor(t / 2 % 3);
    view.setInt16(44 + i * 2, Math.sin(2 * Math.PI * pitch * t) * envelope * 0.6 * 32767, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}
