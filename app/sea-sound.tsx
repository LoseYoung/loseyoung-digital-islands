"use client";

import { useEffect, useRef, useState } from "react";

// Two filtered surf bands with different swell periods. Nothing plays before a click.
function makeSea(context: AudioContext) {
  const buffer = context.createBuffer(2, context.sampleRate * 8, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const out = context.createGain();
  out.gain.value = 0;
  out.connect(context.destination);
  for (const [frequency, rate, gain] of [[370, .106, .28], [1150, .157, .065]]) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = frequency;
    filter.Q.value = -.5;
    const level = context.createGain();
    level.gain.value = gain;
    const wave = context.createOscillator();
    wave.frequency.value = rate;
    const modulation = context.createGain();
    modulation.gain.value = gain * .72;
    wave.connect(modulation).connect(level.gain);
    source.connect(filter).connect(level).connect(out);
    wave.start();
    source.start();
  }
  return out;
}

export default function SeaSound() {
  const sea = useRef<{ context: AudioContext; output: GainNode } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => () => { void sea.current?.context.close(); sea.current = null; }, []);
  useEffect(() => {
    if (!playing) return;
    const visibility = () => {
      const audio = sea.current?.context;
      if (document.hidden) void audio?.suspend();
      else void audio?.resume();
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [playing]);

  const toggle = async () => {
    try {
      if (!sea.current) {
        const context = new AudioContext();
        sea.current = { context, output: makeSea(context) };
      }
      const { context, output } = sea.current;
      if (playing) await context.suspend();
      else {
        await context.resume();
        output.gain.cancelScheduledValues(context.currentTime);
        output.gain.setValueAtTime(0, context.currentTime);
        output.gain.linearRampToValueAtTime(.6, context.currentTime + 1.4);
      }
      setPlaying(!playing);
    } catch { setFailed(true); }
  };
  return <button className="sound" type="button" onClick={toggle} aria-pressed={playing} disabled={failed}
    aria-label={failed ? "当前浏览器无法播放" : playing ? "关闭海浪声" : "开启海浪声"} title={playing ? "关闭海浪声" : "开启海浪声"}>
    <span className="waveform" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></span>
    <span lang="en">{failed ? "Unavailable" : playing ? "Sound on" : "Sound off"}</span>
  </button>;
}
