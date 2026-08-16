import React from "react";
import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { slugOrder, detailData } from "./detail-data";
import "./egg-home.css";

const PHASES = ["anticipate", "crack", "shatter", "reveal", "settle"];

const HOVER_NAMES = ["egg_anim_armature_egg_idle", "armature_egg|idle", "idle"];
const HATCH_NAMES = ["egg_anim_armature_egg_egg3", "armature_egg|egg3", "egg3", "armature_egg|egg2", "egg2"];

function findClip(clips, names) {
  const lower = {};
  for (const [k, v] of Object.entries(clips)) lower[k.toLowerCase()] = v;
  for (const n of names) if (lower[n]) return { name: n, action: lower[n] };
  return null;
}

function formatLogTime() {
  return new Date().toLocaleTimeString("zh-CN", { hour12: false });
}

export default function EggHome({ onViewDetail }) {
  const stageRef = React.useRef(null);
  const eggRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const wrapRef = React.useRef(null);
  const loadingRef = React.useRef(null);
  const qmarkRef = React.useRef(null);
  const diagRef = React.useRef(null);

  const rendererRef = React.useRef(null);
  const sceneRef = React.useRef(null);
  const cameraRef = React.useRef(null);
  const groupRef = React.useRef(null);
  const mixerRef = React.useRef(null);
  const idleActionRef = React.useRef(null);
  const hatchActionRef = React.useRef(null);
  const hatchDurRef = React.useRef(1);
  const hasPlayedHatchRef = React.useRef(false);
  const rafRef = React.useRef(null);
  const clockRef = React.useRef(new THREE.Clock());
  const tRef = React.useRef(0);
  const eggMatRef = React.useRef(null);

  const [current, setCurrent] = React.useState(0);
  const [diagOpen, setDiagOpen] = React.useState(true);
  const [logs, setLogs] = React.useState([]);
  const [hatchDone, setHatchDone] = React.useState(false);

  const eggStateRef = React.useRef({ playing: false, hatchDone: false, hovering: false });

  const projects = React.useMemo(
    () =>
      slugOrder.map((slug) => {
        const data = detailData[slug];
        return {
          slug,
          title: data.title,
          meta: data.eyebrow,
          accent: data.accent,
          desc: data.lead,
        };
      }),
    [],
  );

  const log = React.useCallback((level, msg, detail) => {
    setLogs((prev) => [...prev, { level, msg, detail, time: formatLogTime() }]);
  }, []);

  const addLog = log;

  const setPhase = React.useCallback(
    (phase) => {
      const stage = stageRef.current;
      if (!stage) return;
      PHASES.forEach((c) => {
        if (c !== phase) stage.classList.remove(c);
      });
      stage.classList.add(phase);

      if (phase === "anticipate") setTimeout(() => setPhase("crack"), 520);
      if (phase === "crack") {
        if (hatchActionRef.current) {
          hasPlayedHatchRef.current = true;
          if (idleActionRef.current && idleActionRef.current.isRunning()) {
            idleActionRef.current.stop();
          }
          hatchActionRef.current.reset();
          hatchActionRef.current.play();
          addLog("ok", "__playHatch 触发，破壳中…");
        }
        setTimeout(() => setPhase("shatter"), 380);
      }
      if (phase === "shatter") {
        spawnBits();
        setTimeout(() => setPhase("reveal"), 950);
      }
      if (phase === "reveal") setTimeout(() => setPhase("settle"), 520);
    },
    [addLog],
  );

  const runSequence = React.useCallback(() => {
    const state = eggStateRef.current;
    if (state.playing || state.hatchDone) return;
    state.playing = true;
    stageRef.current?.classList.add("playing");
    setPhase("anticipate");
  }, [setPhase]);

  const resetEgg = React.useCallback(() => {
    const stage = stageRef.current;
    if (stage) stage.className = "egg-stage";
    hasPlayedHatchRef.current = false;
    if (hatchActionRef.current) hatchActionRef.current.stop();
    if (idleActionRef.current) idleActionRef.current.stop();
    eggStateRef.current.playing = false;
    eggStateRef.current.hatchDone = false;
    setHatchDone(false);
    setCurrent(0);
    addLog("ok", "__resetEgg 重置");
  }, [addLog]);

  const spawnBits = React.useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const conf = [
      { cls: "egg-fragment a", n: 9, dist: [90, 210] },
      { cls: "egg-fragment b", n: 9, dist: [90, 210] },
      { cls: "egg-fragment c", n: 9, dist: [90, 210] },
      { cls: "egg-spark", n: 24, dist: [120, 230] },
      { cls: "egg-shard", n: 3, dist: [110, 200] },
    ];
    conf.forEach(({ cls, n, dist }) => {
      for (let i = 0; i < n; i++) {
        const el = document.createElement("div");
        el.className = cls;
        const ang = Math.random() * Math.PI * 2;
        const d = dist[0] + Math.random() * (dist[1] - dist[0]);
        el.style.setProperty("--tx", `${Math.cos(ang) * d}px`);
        el.style.setProperty("--ty", `${Math.sin(ang) * d - 30}px`);
        el.style.setProperty("--fr", `${Math.random() * 720 - 360}deg`);
        el.style.animationDelay = `${Math.random() * 0.08}s`;
        stage.appendChild(el);
        setTimeout(() => el.remove(), 1400);
      }
    });
  }, []);

  const handleView = React.useCallback(() => {
    const slug = projects[current]?.slug;
    if (slug && onViewDetail) onViewDetail(slug);
  }, [current, projects, onViewDetail]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const loadingEl = loadingRef.current;
    const qmarkEl = qmarkRef.current;
    const stageEl = stageRef.current;

    if (!canvas || !wrap || !stageEl) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, 380 / 460, 0.1, 100);
    camera.position.set(0, 0, 6.0);
    cameraRef.current = camera;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb0b0d0, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-3.0, 4.5, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.6);
    rim.position.set(3.5, -2.5, -4);
    scene.add(rim);
    const c1 = new THREE.PointLight(0xff6fae, 1.4, 18);
    const c2 = new THREE.PointLight(0x6fb0ff, 1.4, 18);
    const c3 = new THREE.PointLight(0xc39bff, 1.1, 18);
    scene.add(c1, c2, c3);

    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    const eggMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(0xffc6e0) });
    eggMatRef.current = eggMat;

    addLog("warn", "开始 fetch Egg.fbx", "/assets/Egg.fbx");
    const loader = new FBXLoader();
    loader.load(
      "/assets/Egg.fbx",
      (fbx) => {
        addLog("ok", "FBXLoader onLoad", `animations=${fbx.animations?.length} children=${fbx.children?.length}`);
        if (loadingEl) loadingEl.style.display = "none";

        const size0 = new THREE.Box3().setFromObject(fbx).getSize(new THREE.Vector3());
        const dims = [size0.x, size0.y, size0.z];
        const maxAxis = dims.indexOf(Math.max(...dims));
        if (maxAxis === 2) fbx.rotation.x = -Math.PI / 2;
        else if (maxAxis === 0) fbx.rotation.z = -Math.PI / 2;
        fbx.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(fbx);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const s = 2.6 / size.y;
        fbx.scale.setScalar(s);
        fbx.position.set(-center.x * s, -center.y * s, -center.z * s);

        fbx.traverse((o) => {
          if (o.isMesh) o.material = eggMat;
        });
        group.add(fbx);
        addLog("ok", "FBX 已入场景", `scale=${s.toFixed(2)} box=${size.x.toFixed(2)}x${size.y.toFixed(2)}x${size.z.toFixed(2)}`);

        if (fbx.animations && fbx.animations.length) {
          const mixer = new THREE.AnimationMixer(fbx);
          mixerRef.current = mixer;
          const clips = {};
          fbx.animations.forEach((c) => {
            const key = (c.name.split("|").pop() || c.name).toLowerCase();
            clips[key] = c;
            addLog("warn", "动画片段", `${c.name} → key=${key} dur=${c.duration.toFixed(2)}s`);
          });

          const idleHit = findClip(clips, HOVER_NAMES);
          const hatchHit = findClip(clips, HATCH_NAMES);
          if (idleHit) {
            idleActionRef.current = mixer.clipAction(idleHit.action);
            idleActionRef.current.loop = THREE.LoopRepeat;
            addLog("ok", "匹配到悬停动画", `${idleHit.name} dur=${idleHit.action.duration.toFixed(2)}`);
          } else {
            addLog("err", "未找到 Idle 动画，可接受名：" + HOVER_NAMES.join(", "));
          }
          if (hatchHit) {
            hatchActionRef.current = mixer.clipAction(hatchHit.action);
            hatchActionRef.current.loop = THREE.LoopOnce;
            hatchActionRef.current.clampWhenFinished = true;
            hatchDurRef.current = hatchHit.action.duration;
            addLog("ok", "匹配到破壳动画", `${hatchHit.name} dur=${hatchDurRef.current.toFixed(2)}s`);
          } else {
            addLog("err", "未找到 Egg3 动画，可接受名：" + HATCH_NAMES.join(", "));
          }
        } else {
          addLog("warn", "FBX 未解析到动画片段");
        }
      },
      (xhr) => {
        if (xhr && xhr.lengthComputable) {
          addLog("warn", `FBX 下载 ${((xhr.loaded / xhr.total) * 100) | 0}%`, `${xhr.loaded}/${xhr.total}`);
        }
      },
      (err) => {
        if (loadingEl) loadingEl.textContent = "FBX 加载失败（看顶部自检面板）";
        addLog("err", "FBXLoader onError", err && (err.stack || err.message || JSON.stringify(err)));
      },
    );

    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    function spinOmega(t) {
      const base = 0.55;
      const a1 = 0.22, f1 = 0.43;
      const a2 = 0.1, f2 = 1.27;
      return base + a1 * Math.sin(t * f1) + a2 * Math.sin(t * f2);
    }

    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      const dt = clockRef.current.getDelta();
      tRef.current += dt;
      const t = tRef.current;
      const state = eggStateRef.current;

      if (state.playing) {
        group.rotation.x *= 0.86;
        group.rotation.y *= 0.86;
        group.rotation.z *= 0.86;
      } else if (!state.hatchDone) {
        const omega = spinOmega(t);
        group.rotation.y -= omega * dt;
        if (state.hovering && idleActionRef.current && !idleActionRef.current.isRunning()) {
          idleActionRef.current.reset();
          idleActionRef.current.play();
        }
        if (!state.hovering && idleActionRef.current && idleActionRef.current.isRunning()) {
          idleActionRef.current.stop();
        }
      }

      if (mixerRef.current) mixerRef.current.update(dt);

      if (state.playing && hatchActionRef.current && hatchActionRef.current.time >= hatchDurRef.current - 0.04) {
        state.playing = false;
        state.hatchDone = true;
        setHatchDone(true);
        stageEl.classList.add("hatchDone");
        addLog("ok", "Egg3 动画播完 → 保持结尾帧");
      }

      c1.position.set(Math.cos(t * 0.7) * 3.0, 1.8, Math.sin(t * 0.7) * 3.0);
      c2.position.set(Math.cos(t * 0.7 + Math.PI) * 3.0, -1.0, Math.sin(t * 0.7 + Math.PI) * 3.0);
      c3.position.set(Math.cos(t * 0.45) * 2.6, 2.6, Math.sin(t * 0.45) * 2.6);

      const palette = [
        { h: 0.55, s: 0.78, l: 0.66 },
        { h: 0.92, s: 0.78, l: 0.72 },
        { h: 0.34, s: 0.78, l: 0.62 },
        { h: 0.74, s: 0.78, l: 0.66 },
        { h: 0.49, s: 0.78, l: 0.66 },
      ];
      const T_SWITCH = 7.0;
      const phaseIdx = Math.floor(t / T_SWITCH) % palette.length;
      const nextIdx = (phaseIdx + 1) % palette.length;
      const localT = t / T_SWITCH - phaseIdx;
      const e = localT < 0.5 ? 2 * localT * localT : -1 + (4 - 2 * localT) * localT;
      const cur = palette[phaseIdx];
      const nxt = palette[nextIdx];
      let dh = nxt.h - cur.h;
      if (dh > 0.5) dh -= 1;
      if (dh < -0.5) dh += 1;
      const eggHue = (cur.h + dh * e + 1) % 1;
      const eggS = cur.s + (nxt.s - cur.s) * e;
      const eggL = cur.l + (nxt.l - cur.l) * e;
      eggMat.color.setHSL(eggHue, eggS, eggL);

      const qhue = (eggHue + 0.5) % 1;
      if (qmarkEl) qmarkEl.style.color = `hsl(${(qhue * 360) | 0}, 100%, 58%)`;

      renderer.render(scene, camera);
    };
    animate();
    addLog("ok", "主循环已启动");

    const errorHandler = (e) => addLog("err", "Uncaught: " + e.message, (e.error && e.error.stack) || e.filename + ":" + e.lineno);
    const rejectionHandler = (e) => addLog("err", "Promise rejection: " + (e.reason && e.reason.message || e.reason), e.reason && e.reason.stack);
    window.addEventListener("error", errorHandler);
    window.addEventListener("unhandledrejection", rejectionHandler);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("error", errorHandler);
      window.removeEventListener("unhandledrejection", rejectionHandler);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      if (mixerRef.current) mixerRef.current.stopAllAction();
    };
  }, [addLog]);

  React.useEffect(() => {
    const egg = eggRef.current;
    if (!egg) return;

    const onEnter = () => {
      eggStateRef.current.hovering = true;
    };
    const onLeave = () => {
      eggStateRef.current.hovering = false;
      if (idleActionRef.current && idleActionRef.current.isRunning()) {
        idleActionRef.current.stop();
      }
    };
    const onClick = () => runSequence();

    egg.addEventListener("pointerenter", onEnter);
    egg.addEventListener("pointerleave", onLeave);
    egg.addEventListener("click", onClick);

    return () => {
      egg.removeEventListener("pointerenter", onEnter);
      egg.removeEventListener("pointerleave", onLeave);
      egg.removeEventListener("click", onClick);
    };
  }, [runSequence]);

  const project = projects[current];

  return (
    <section className="egg-home" id="intro" aria-label="炫彩蛋首页">
      <p className="egg-hint">悬停看 Idle 动画 · 点击破壳看 Egg3 动画（结尾帧保持）</p>

      {diagOpen && (
        <div className="egg-diag" ref={diagRef}>
          <button className="egg-diag-close" onClick={() => setDiagOpen(false)} aria-label="关闭自检面板">
            ×
          </button>
          {logs.map((log, i) => (
            <div key={i} className={log.level}>
              <span className="lbl">[{log.time}]</span>
              {log.msg}
              {log.detail && (
                <pre style={{ whiteSpace: "pre-wrap", margin: "4px 0 0", color: "#5b5174" }}>{log.detail}</pre>
              )}
            </div>
          ))}
        </div>
      )}
      {!diagOpen && (
        <button
          className="egg-diag-reopen"
          onClick={() => setDiagOpen(true)}
          aria-label="打开自检面板"
          title="打开自检面板"
        >
          ·
        </button>
      )}

      <div className={`egg-stage${hatchDone ? " hatchDone" : ""}`} ref={stageRef}>
        <div className="egg-darken" />
        <div className="egg-rays" />
        <div className="egg-flash" />
        <div className="egg-shadow" />
        <div className="egg-rotator" ref={eggRef}>
          <div className="egg-wrap" ref={wrapRef}>
            <canvas className="egg-canvas" ref={canvasRef} width="380" height="460" />
            <div className="egg-loading" ref={loadingRef}>
              加载 FBX 蛋…
            </div>
            <div className="egg-qmark" ref={qmarkRef} aria-hidden="true">
              ?
            </div>
          </div>
        </div>
        <div className="egg-ring" />

        <div className="egg-card">
          <div className="egg-card-top">
            <span className="egg-card-brand">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2 2 7l10 5 10-5-10-5Z" />
                <path d="m2 17 10 5 10-5" />
                <path d="m2 12 10 5 10-5" />
              </svg>
              Project Room
            </span>
            <button className="egg-card-close" onClick={resetEgg}>
              ✕ 重新孵化
            </button>
          </div>
          <div className="egg-card-cover" style={{ "--accent": project.accent }}>
            {project.title}
          </div>
          <div className="egg-card-head">
            <p className="egg-card-meta">{project.meta}</p>
            <h2>{project.title}</h2>
            <p className="egg-card-desc">{project.desc}</p>
          </div>
          <div className="egg-card-body">
            <div className="egg-card-block">封面 / 主视觉占位</div>
            <div className="egg-card-block">过程稿 / 细节占位</div>
          </div>
          <button className="egg-card-view" onClick={handleView}>
            查看详情
          </button>
          <div className="egg-card-nav">
            <button onClick={() => setCurrent((c) => (c - 1 + projects.length) % projects.length)}>← 上一个</button>
            <span>
              {current + 1} / {projects.length}
            </span>
            <button onClick={() => setCurrent((c) => (c + 1) % projects.length)}>下一个 →</button>
          </div>
          <div className="egg-card-foot">把作品放进彩蛋里 ✨</div>
        </div>
      </div>
    </section>
  );
}
