import { Composition, Folder, Still } from "remotion";
import { WW1Video } from "./ww1/WW1Video";
import { WW2Video } from "./ww2/WW2Video";
import { ColdWarVideo } from "./cold/ColdWarVideo";
import { ValkyrieVideo } from "./valkyrie/ValkyrieVideo";
import { StalingradVideo } from "./stalingrad/StalingradVideo";
import { FranceVideo } from "./france/FranceVideo";
import { DDayVideo } from "./dday/DDayVideo";
import { ChildhoodVideo } from "./childhood/ChildhoodVideo";
import { KDThumbAge, KDThumbFlak, KDThumbSpan } from "./childhood/Thumbnail";
import { KDThumbCartoon } from "./childhood/ThumbnailCartoon";
import { BerlinCast, BerlinFrameCellar, BerlinFrameKitchen, BerlinFrameStreet, BerlinFrameTitle, BerlinThumb } from "./berlin/Overview";
import childhoodTimings from "./childhood/timings.json";
import { DDThumbClassic, DDThumbFailed, FRThumbClassic, FRThumbOrder, SGThumbClassic, SGThumbRat } from "./series/thumbs";
import { VKThumbClassic, VKThumbClock, VKThumbClose } from "./valkyrie/Thumbnail";
import { ThumbClock, ThumbMap, ThumbWrongTurn } from "./ww1/Thumbnail";
import { W2ThumbAtomic, W2ThumbMap, W2ThumbStaged } from "./ww2/Thumbnail";
import { DayThumbClock, DayThumbHelmet } from "./day/Thumbnail";
import { CWThumb13, CWThumbMap, CWThumbNo } from "./cold/Thumbnail";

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
        durationInFrames={15312}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ColdWarExplained"
        component={ColdWarVideo}
        durationInFrames={14490}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PlotToKillHitler"
        component={ValkyrieVideo}
        durationInFrames={13201}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="StalingradExplained"
        component={StalingradVideo}
        durationInFrames={12101}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LiberationOfFrance"
        component={FranceVideo}
        durationInFrames={11743}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DDayExplained"
        component={DDayVideo}
        durationInFrames={11674}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="YoureElevenWW2"
        component={ChildhoodVideo}
        durationInFrames={Math.ceil(childhoodTimings.total * 30)}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="Thumbnails">
        <Still id="ThumbClock" component={ThumbClock} width={1920} height={1080} />
        <Still id="ThumbWrongTurn" component={ThumbWrongTurn} width={1920} height={1080} />
        <Still id="ThumbMap" component={ThumbMap} width={1920} height={1080} />
        <Still id="W2ThumbAtomic" component={W2ThumbAtomic} width={1920} height={1080} />
        <Still id="W2ThumbStaged" component={W2ThumbStaged} width={1920} height={1080} />
        <Still id="W2ThumbMap" component={W2ThumbMap} width={1920} height={1080} />
        <Still id="DayThumbHelmet" component={DayThumbHelmet} width={1920} height={1080} />
        <Still id="DayThumbClock" component={DayThumbClock} width={1920} height={1080} />
        <Still id="CWThumbNo" component={CWThumbNo} width={1920} height={1080} />
        <Still id="CWThumb13" component={CWThumb13} width={1920} height={1080} />
        <Still id="CWThumbMap" component={CWThumbMap} width={1920} height={1080} />
        <Still id="VKThumbClose" component={VKThumbClose} width={1920} height={1080} />
        <Still id="VKThumbClock" component={VKThumbClock} width={1920} height={1080} />
        <Still id="VKThumbClassic" component={VKThumbClassic} width={1920} height={1080} />
        <Still id="SGThumbRat" component={SGThumbRat} width={1920} height={1080} />
        <Still id="SGThumbClassic" component={SGThumbClassic} width={1920} height={1080} />
        <Still id="DDThumbFailed" component={DDThumbFailed} width={1920} height={1080} />
        <Still id="DDThumbClassic" component={DDThumbClassic} width={1920} height={1080} />
        <Still id="FRThumbOrder" component={FRThumbOrder} width={1920} height={1080} />
        <Still id="FRThumbClassic" component={FRThumbClassic} width={1920} height={1080} />
        <Still id="KDThumbAge" component={KDThumbAge} width={1920} height={1080} />
        <Still id="KDThumbSpan" component={KDThumbSpan} width={1920} height={1080} />
        <Still id="KDThumbFlak" component={KDThumbFlak} width={1920} height={1080} />
        <Still id="KDThumbCartoon" component={KDThumbCartoon} width={1920} height={1080} />
        <Still id="BerlinCast" component={BerlinCast} width={1920} height={1080} />
        <Still id="BerlinFrameStreet" component={BerlinFrameStreet} width={1920} height={1080} />
        <Still id="BerlinFrameCellar" component={BerlinFrameCellar} width={1920} height={1080} />
        <Still id="BerlinFrameTitle" component={BerlinFrameTitle} width={1920} height={1080} />
        <Still id="BerlinFrameKitchen" component={BerlinFrameKitchen} width={1920} height={1080} />
        <Still id="BerlinThumb" component={BerlinThumb} width={1920} height={1080} />
      </Folder>
    </>
  );
};
