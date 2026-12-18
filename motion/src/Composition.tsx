import { useLayoutEffect, useRef } from "react";
import { Series, useVideoConfig, useCurrentFrame, interpolate } from "remotion";
import { draw, pathColor } from "./network";
import { Scene, scenes, stepFrames, fps as defaultFps } from "./scenes";
import "./slide.css";

const pair = (n: number) => String(n).padStart(2, "0");
function Terminal({ scene, step }: { scene: Scene; step: number }) {
  const response = scene.id === "Response";
  const lines =
    response && step > 0
      ? [
          [],
          [
            ":status   301",
            "location:",
            "https://www.google.com/",
            "",
            "302   Found",
          ],
          [":status   304", 'etag      "v1"', "", "No response body"],
          [
            ":status   404",
            "Not Found",
            "",
            ":status   500",
            "Internal Server Error",
          ],
        ][step]
      : scene.code!;
  const highlights =
    scene.id === "Address"
      ? [[0], [1, 2], [3], [4, 5]]
      : [[0, 1, 2, 3], [4, 5], [6], [0, 1, 2, 3, 4, 5, 6]];
  return (
    <div className="terminal" dir="ltr">
      <div className="bar">
        <i />
        <i />
        <i />
        <span>
          {scene.id === "Address"
            ? "URL PARSER"
            : response
              ? "HTTP/2   ·   RESPONSE"
              : "HTTP/2   ·   REQUEST"}
        </span>
      </div>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            color: (
              response
                ? i === 0 || line.startsWith(":")
                : highlights[step].includes(i)
            )
              ? "#6ffade"
              : "#ded9f4",
          }}
        >
          {line || " "}
        </div>
      ))}
    </div>
  );
}

function Animation({ scene }: { scene: Scene }) {
  if (!scene.steps.length) return <Beat scene={scene} offset={0} />;
  const length = stepFrames(scene);
  return (
    <Series>
      {scene.steps.map((step, i) => (
        <Series.Sequence
          key={i}
          name={step[2]}
          durationInFrames={length}
          layout="none"
        >
          <Beat scene={scene} offset={i * length} />
        </Series.Sequence>
      ))}
    </Series>
  );
}
function Beat({ scene, offset }: { scene: Scene; offset: number }) {
  const frame = useCurrentFrame(),
    { fps } = useVideoConfig();
  return <Frame scene={scene} frame={frame + offset} fps={fps} />;
}
function Frame({
  scene,
  frame,
  fps,
  print = false,
}: {
  scene: Scene;
  frame: number;
  fps: number;
  print?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const length = stepFrames(scene);
  const step = Math.floor(frame / length);
  const progress = (frame % length) / length;
  const current = scene.steps[step];
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!;
    draw(c, scene, step, progress, frame / fps);
    if (print) {
      c.save();
      c.globalCompositeOperation = "destination-over";
      c.fillStyle = "#0d0c19";
      c.fillRect(0, 0, 1920, 1080);
      c.restore();
    }
  }, [frame, scene, step, progress, fps, print]);
  return (
    <>
      <canvas ref={ref} width={1920} height={1080} aria-hidden="true" />
      {scene.devices.map(([, title, detail, x, y], i) => {
        const side = scene.branch && i > 1;
        const active = current[0] === i || current[1] === i;
        return (
          <div
            key={i}
            className={side ? "device side" : "device"}
            style={{
              left: side ? x + 108 : x,
              top: side ? y - 42 : y + (scene.lanes ? 167 : 142),
              opacity: active ? 1 : 0.8,
            }}
          >
            <b>{title}</b>
            <span dir="ltr">{detail}</span>
          </div>
        );
      })}
      {scene.code && <Terminal scene={scene} step={step} />}
      {scene.lanes &&
        scene.steps.map((s, i) => (
          <div
            key={i}
            className="lane"
            dir="ltr"
            style={{
              top: 374 + i * 134,
              color: step === i ? pathColor(scene, i) : "#bbb6d0",
            }}
          >
            {s[2]}
          </div>
        ))}
      {current && (
        <div className="caption" style={{ color: pathColor(scene, step) }}>
          <div className="beat" dir="ltr">
            <b>{pair(step + 1)}</b> / {pair(scene.steps.length)}
          </div>
          <span
            style={{
              opacity: interpolate(progress, [0, 0.075], [0.65, 1], {
                extrapolateRight: "clamp",
              }),
            }}
          >
            {current[3]}
          </span>
          {!scene.lanes && <code dir="ltr">{current[2]}</code>}
          <div className="ticks">
            {scene.steps.map((_, i) => (
              <i key={i}>
                <em
                  style={{
                    width:
                      (i === step ? progress : i < step ? 1 : 0) * 100 + "%",
                  }}
                />
              </i>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export function Slide({
  index,
  stillFrame,
}: {
  index: number;
  stillFrame?: number;
}) {
  const scene = scenes[index];
  return (
    <section className={"network-slide" + (!index ? " hero" : "")} dir="rtl">
      {stillFrame === undefined ? (
        <Animation scene={scene} />
      ) : (
        <Frame print scene={scene} frame={stillFrame} fps={defaultFps} />
      )}
      <header>
        <svg viewBox="0 0 52 52" width="54" height="54" aria-hidden="true">
          <path d="M2 43 23 4 23 31Z" fill="#b997ff" />
          <path d="M27 4 49 43 27 31Z" fill="#55edd7" />
          <path d="M6 47 25 35 46 47Z" fill="#ffc76e" />
        </svg>
        <b>مبانی شبکه</b>
        <i />
        {scene.topic}
      </header>
      <div className="count" dir="ltr">
        <strong>{pair(index + 1)}</strong> / {scenes.length}
      </div>
      {index ? (
        <div className="headline">
          <h1>{scene.title}</h1>
          <p>{scene.lead}</p>
        </div>
      ) : (
        <div className="headline">
          <h1>
            وقتی <bdi dir="ltr">google.com</bdi> را می‌زنیم،
            <span>چه اتفاقی می‌افتد؟</span>
          </h1>
          <p>{scene.lead}</p>
        </div>
      )}
      <div className="camera" aria-label="جای تصویر مدرس" />
      <div className="track">
        {scenes.map((s, i) => (
          <i
            key={s.id}
            style={{
              background:
                i < index ? "#9570f9" : i === index ? "#f2eaff" : "#393648",
            }}
          />
        ))}
      </div>
    </section>
  );
}
