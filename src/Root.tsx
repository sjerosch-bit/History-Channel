import { Composition, Folder, Still } from "remotion";
import { WW1Video } from "./ww1/WW1Video";
import { WW2Video } from "./ww2/WW2Video";
import { ThumbClock, ThumbMap, ThumbWrongTurn } from "./ww1/Thumbnail";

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
      <Composition
        id="WW2Explained"
        component={WW2Video}
        durationInFrames={14717}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="Thumbnails">
        <Still id="ThumbClock" component={ThumbClock} width={1920} height={1080} />
        <Still id="ThumbWrongTurn" component={ThumbWrongTurn} width={1920} height={1080} />
        <Still id="ThumbMap" component={ThumbMap} width={1920} height={1080} />
      </Folder>
    </>
  );
};
