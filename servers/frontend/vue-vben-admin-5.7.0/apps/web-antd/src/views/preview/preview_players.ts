import type { InjectionKey } from 'vue';

import { reactive } from 'vue';

import Hls from 'hls.js';

import { PREVIEW_FIRST_FRAME_MS } from '#/constants/preview_slot_const';

import { previewHlsUrl } from './preview_slot';

export type PreviewPhase = 'failed' | 'loading' | 'playing';

export class PreviewPlayer {
  frame: number;
  hls: Hls | null;
  state: {
    height: number;
    paused: boolean;
    phase: PreviewPhase;
    width: number;
  };
  timer: number;
  url: string;
  video: HTMLVideoElement;

  constructor(url: string) {
    this.url = url;
    this.hls = null;
    this.timer = 0;
    this.frame = 0;
    this.video = document.createElement('video');
    this.state = reactive({
      height: 0,
      paused: false,
      phase: 'loading',
      width: 0,
    });
    this.video.className = 'pointer-events-none h-full w-full object-contain';
    this.video.autoplay = true;
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.addEventListener('pause', this.onPause);
    this.video.addEventListener('play', this.onPlay);
    this.video.addEventListener('resize', this.onResize);
  }

  arm() {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(this.fail, PREVIEW_FIRST_FRAME_MS);
    this.frame = this.video.requestVideoFrameCallback(this.onFrame);
  }

  destroy() {
    window.clearTimeout(this.timer);
    this.video.cancelVideoFrameCallback(this.frame);
    this.video.removeEventListener('pause', this.onPause);
    this.video.removeEventListener('play', this.onPlay);
    this.video.removeEventListener('resize', this.onResize);
    this.hls?.destroy();
    this.hls = null;
    this.video.remove();
  }

  fail = () => {
    window.clearTimeout(this.timer);
    this.video.cancelVideoFrameCallback(this.frame);
    this.hls?.destroy();
    this.hls = null;
    this.state.phase = 'failed';
  };

  onError = (event: string, data: { fatal: boolean }) => {
    event && data.fatal && this.fail();
  };

  onFrame = () => {
    const pending = this.state.phase === 'loading';
    window.clearTimeout(this.timer);
    this.state.phase = pending ? 'playing' : this.state.phase;
    pending && this.onResize();
  };

  onPause = () => {
    this.state.paused = this.state.phase === 'playing';
  };

  onPlay = () => {
    this.state.paused = false;
  };

  onResize = () => {
    this.state.width = this.video.videoWidth;
    this.state.height = this.video.videoHeight;
  };

  open() {
    window.clearTimeout(this.timer);
    this.video.cancelVideoFrameCallback(this.frame);
    this.hls?.destroy();
    this.state.height = 0;
    this.state.paused = false;
    this.state.phase = 'loading';
    this.state.width = 0;
    const supported = Hls.isSupported();
    this.hls = supported ? new Hls({ lowLatencyMode: true }) : null;
    this.hls?.on(Hls.Events.ERROR, this.onError);
    this.hls?.loadSource(this.url);
    this.hls?.attachMedia(this.video);
    supported ? this.arm() : this.fail();
    void this.video.play();
  }

  pause() {
    this.video.pause();
    this.state.paused = true;
  }

  play() {
    this.hls?.startLoad(-1);
    void this.video.play();
    this.state.paused = false;
  }
}

export const PREVIEW_PLAYERS: InjectionKey<PreviewPlayers> = Symbol('preview-players');

export class PreviewPlayers {
  players: Record<string, PreviewPlayer>;

  constructor() {
    this.players = reactive({});
  }

  attach(host: HTMLElement, id: string, name: string) {
    const url = previewHlsUrl(name);
    const existing = this.players[id];
    const player = existing ?? new PreviewPlayer(url);
    this.players[id] = player;
    host.replaceChildren(player.video);
    existing || player.open();
  }

  detach(host: HTMLElement) {
    host.replaceChildren();
  }

  refresh(id: string) {
    this.players[id]?.open();
  }

  retain(ids: string[]) {
    const live = new Set(ids);
    for (const id of Object.keys(this.players)) {
      live.has(id) || this.drop(id);
    }
  }

  drop(id: string) {
    this.players[id]?.destroy();
    delete this.players[id];
  }
}
