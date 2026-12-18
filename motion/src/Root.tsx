import { Composition } from "remotion";
import { Slide } from "./Composition";
import { duration, fps, scenes } from "./scenes";
export const RemotionRoot = () => (
  <>
    <Composition
      id="Globe"
      component={Slide}
      defaultProps={{ index: 0 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[0])}
    />
    <Composition
      id="Overview"
      component={Slide}
      defaultProps={{ index: 1 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[1])}
    />
    <Composition
      id="Address"
      component={Slide}
      defaultProps={{ index: 2 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[2])}
    />
    <Composition
      id="Cache"
      component={Slide}
      defaultProps={{ index: 3 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[3])}
    />
    <Composition
      id="DNS"
      component={Slide}
      defaultProps={{ index: 4 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[4])}
    />
    <Composition
      id="Routing"
      component={Slide}
      defaultProps={{ index: 5 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[5])}
    />
    <Composition
      id="TCP"
      component={Slide}
      defaultProps={{ index: 6 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[6])}
    />
    <Composition
      id="TLS"
      component={Slide}
      defaultProps={{ index: 7 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[7])}
    />
    <Composition
      id="Request"
      component={Slide}
      defaultProps={{ index: 8 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[8])}
    />
    <Composition
      id="Edge"
      component={Slide}
      defaultProps={{ index: 9 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[9])}
    />
    <Composition
      id="Response"
      component={Slide}
      defaultProps={{ index: 10 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[10])}
    />
    <Composition
      id="Parsing"
      component={Slide}
      defaultProps={{ index: 11 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[11])}
    />
    <Composition
      id="Rendering"
      component={Slide}
      defaultProps={{ index: 12 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[12])}
    />
    <Composition
      id="Revisit"
      component={Slide}
      defaultProps={{ index: 13 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[13])}
    />
    <Composition
      id="Summary"
      component={Slide}
      defaultProps={{ index: 14 }}
      width={1920}
      height={1080}
      fps={fps}
      durationInFrames={duration(scenes[14])}
    />
  </>
);
