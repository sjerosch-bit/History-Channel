import { Composition } from "remotion";
import { WW1Video } from "./ww1/WW1Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WW1Explained"
        component={WW1Video}
        durationInFrames={15035}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
