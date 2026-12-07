import { useEffect, useLayoutEffect, useState } from 'react';
import { PanResponder, Platform, type GestureResponderEvent, type PanResponderGestureState, type PanResponderInstance } from 'react-native';

import { clampView, TAP_SLOP, zoomAt, type View } from './viewport';

interface Pt {
  id: number | string;
  x: number;
  y: number;
}

/** Harita kabının yerel/web düğümünden kullanılan kısım. */
interface MapNode {
  measureInWindow?: (cb: (x: number, y: number) => void) => void;
}

export interface MapGestureOptions {
  /** Harita kabı (web'de DOM düğümü). */
  getNode: () => MapNode | null;
  /** Anlık görünüm. */
  getView: () => View;
  /** Ekran boyutu (piksel). */
  getSize: () => { w: number; h: number };
  /** Kullanıcı haritayı kaydırdı ya da ölçekledi. */
  onMove: (v: View) => void;
  /** Hareket başlarken (ör. süren animasyonu durdurmak için). */
  onStart: () => void;
  /** Çift dokunuş, kap koordinatlarında. */
  onDoubleTap: (x: number, y: number) => void;
  /** Kaydırma/ölçekleme bitti (parmak kalktı ya da tekerlek durdu): görünüm kalıcı olarak çizilir. */
  onEnd?: () => void;
}

const DOUBLE_MS = 300;
const DOUBLE_DIST = 30;

const focal = (pts: Pt[]) => {
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p.x;
    y += p.y;
  }
  return { x: x / pts.length, y: y / pts.length };
};
const spread = (pts: Pt[]) => (pts.length < 2 ? 0 : Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
const key = (pts: Pt[]) => pts.map((p) => p.id).join(',');

/**
 * Tek parmakla kaydırma, iki parmakla odak noktasında yakınlaştırma, çift dokunuşla 2× yakınlaşma.
 * Yerelde PanResponder, web'de doğrudan işaretçi (pointer) ve tekerlek olayları kullanılır.
 */
export class MapGestures {
  /** Son hareket TAP_SLOP pikselden fazla kaydı ya da çok parmaklıydı: dokunma sayılmaz. */
  moved = false;
  readonly panHandlers: PanResponderInstance['panHandlers'] | object;
  private anchor: { view: View; fx: number; fy: number; dist: number; ids: string } | null = null;
  private start: { x: number; y: number; t: number } | null = null;
  private multi = false;
  private lastTap: { x: number; y: number; t: number } | null = null;
  private origin = { x: 0, y: 0 };

  constructor(public opts: MapGestureOptions) {
    this.panHandlers = Platform.OS === 'web' ? {} : this.createPanResponder().panHandlers;
  }

  setOptions(opts: MapGestureOptions) {
    this.opts = opts;
  }

  /** Kabın pencere içindeki yerini yeniler (yerelde odak noktası hesabı için). */
  measure() {
    this.opts.getNode()?.measureInWindow?.((x, y) => (this.origin = { x, y }));
  }

  private reanchor(pts: Pt[]) {
    const f = focal(pts);
    this.anchor = { view: this.opts.getView(), fx: f.x, fy: f.y, dist: spread(pts), ids: key(pts) };
  }

  begin(pts: Pt[]) {
    this.opts.onStart();
    this.moved = false;
    this.multi = pts.length > 1;
    const f = focal(pts);
    this.start = { x: f.x, y: f.y, t: Date.now() };
    this.reanchor(pts);
  }

  update(pts: Pt[]) {
    const start = this.start;
    if (!pts.length || !start) return;
    if (pts.length > 1) this.multi = true;
    if (!this.anchor || this.anchor.ids !== key(pts)) this.reanchor(pts);
    const a = this.anchor!;
    const f = focal(pts);
    if (!this.moved && (this.multi || Math.hypot(f.x - start.x, f.y - start.y) > TAP_SLOP)) this.moved = true;
    if (!this.moved) return;
    const { w: sw, h: sh } = this.opts.getSize();
    const d = spread(pts);
    const factor = pts.length > 1 && a.dist > 10 && d > 10 ? a.dist / d : 1;
    // Çapa noktasının altındaki harita noktası parmakların yeni odağına gelir.
    const z = zoomAt(a.view, factor, a.fx, a.fy, sw, sh);
    const k = z.w / sw;
    this.opts.onMove(clampView({ w: z.w, cx: z.cx - (f.x - a.fx) * k, cy: z.cy - (f.y - a.fy) * k }, sh / sw));
  }

  end() {
    const start = this.start;
    if (this.moved) this.opts.onEnd?.();
    const now = Date.now();
    if (start && !this.moved && !this.multi && now - start.t < 400) {
      const last = this.lastTap;
      if (last && now - last.t < DOUBLE_MS && Math.hypot(last.x - start.x, last.y - start.y) < DOUBLE_DIST) {
        this.lastTap = null;
        this.opts.onDoubleTap(start.x, start.y);
      } else this.lastTap = { x: start.x, y: start.y, t: now };
    } else this.lastTap = null;
    this.start = null;
    this.anchor = null;
  }

  private createPanResponder() {
    const pts = (e: GestureResponderEvent): Pt[] =>
      (e.nativeEvent.touches ?? []).map((t) => ({ id: t.identifier, x: t.pageX - this.origin.x, y: t.pageY - this.origin.y }));
    const moved = (g: PanResponderGestureState) => g.numberActiveTouches > 1 || Math.hypot(g.dx, g.dy) > TAP_SLOP;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: (e) => (e.nativeEvent.touches?.length ?? 0) > 1,
      onMoveShouldSetPanResponder: (_e, g) => moved(g),
      // Bir işaretin üstünde başlayan sürükleme haritaya geçer; işaretin onPress'i iptal olur.
      onMoveShouldSetPanResponderCapture: (_e, g) => moved(g),
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (e, g) => {
        this.measure();
        const p = pts(e);
        const late = p.length === 1 && (g.dx !== 0 || g.dy !== 0);
        // Yakalama hareketle olduysa başlangıcı parmağın ilk değdiği yere al ki ilk kayma kaybolmasın.
        this.begin(late ? [{ ...p[0], x: p[0].x - g.dx, y: p[0].y - g.dy }] : p.length ? p : [{ id: 0, x: 0, y: 0 }]);
        if (late) this.update(p);
      },
      onPanResponderMove: (e) => this.update(pts(e)),
      onPanResponderRelease: () => this.end(),
      onPanResponderTerminate: () => this.end(),
    });
  }

  /** Web: kaba işaretçi ve tekerlek dinleyicileri bağlar; sökme işlevi döner. */
  attachWeb(): (() => void) | undefined {
    const el = this.opts.getNode() as unknown as HTMLElement | null;
    if (Platform.OS !== 'web' || !el || typeof el.addEventListener !== 'function') return undefined;
    const active = new Map<number, Pt>();
    let rect = el.getBoundingClientRect();
    const list = () => [...active.values()];
    const at = (e: PointerEvent): Pt => ({ id: e.pointerId, x: e.clientX - rect.left, y: e.clientY - rect.top });
    const detach = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    const move = (e: PointerEvent) => {
      if (!active.has(e.pointerId)) return;
      active.set(e.pointerId, at(e));
      this.update(list());
    };
    // Pencerede dinlenir: işaretlerin onPointerUp'ı önce çalışır ve `moved` hâlâ bu hareketi gösterir.
    const up = (e: PointerEvent) => {
      if (!active.delete(e.pointerId)) return;
      if (active.size > 0) return this.update(list());
      this.end();
      detach();
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      rect = el.getBoundingClientRect();
      const first = active.size === 0;
      active.set(e.pointerId, at(e));
      if (!first) return this.update(list());
      this.begin(list());
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };
    let idle: ReturnType<typeof setTimeout> | null = null;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      rect = el.getBoundingClientRect();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rect.height : 1;
      // ctrlKey: dokunmatik yüzeyde kıstırma; daha hassas tepki.
      const factor = Math.exp(Math.max(-200, Math.min(200, e.deltaY * unit)) * (e.ctrlKey ? 0.01 : 0.0015));
      const { w: sw, h: sh } = this.opts.getSize();
      this.opts.onStart();
      this.opts.onMove(clampView(zoomAt(this.opts.getView(), factor, e.clientX - rect.left, e.clientY - rect.top, sw, sh), sh / sw));
      if (idle) clearTimeout(idle);
      idle = setTimeout(() => {
        idle = null;
        this.opts.onEnd?.();
      }, 160);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('wheel', wheel);
      if (idle) clearTimeout(idle);
      detach();
    };
  }
}

export function useMapGestures(opts: MapGestureOptions): MapGestures {
  const [g] = useState(() => new MapGestures(opts));
  useLayoutEffect(() => {
    g.setOptions(opts);
  });
  useEffect(() => g.attachWeb(), [g]);
  return g;
}
