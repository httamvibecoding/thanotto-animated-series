// Registers the video chosen by the VIDEO env var (render.command asks). Story = src/videos/<VIDEO>/.
import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
import {LivingRoomScene} from './videos/04_living_room_toon/scene';
import {MinhRoomScene} from './videos/05_minh_room/scene';
import {MinhRoom2Scene} from './videos/05_minh_room/scene2';
import {ThanottoTestScene} from './videos/06_thanotto/scene';
import {ThanottoCodeTestScene} from './videos/06_thanotto/codetest';
import {ThanottoHookScene} from './videos/06_thanotto/hook';
import {NeighbourCodeTestScene} from './videos/06_thanotto/neighbourtest';
import {ThanottoEp1Scene, EP1_FRAMES} from './videos/06_thanotto/ep1';
import {Ep2CodeTestScene} from './videos/06_thanotto/ep2test';
import {PoseQcScene} from './videos/06_thanotto/poseqcscene';
import {Ep2DemoScene, EP2_DEMO_FRAMES, ExprSheetScene} from './videos/06_thanotto/ep2demo';
import {Ep2Scene, EP2_FRAMES} from './videos/06_thanotto/ep2';
export const Root = () => (<>
  <Composition id="LivingRoom" component={LivingRoomScene} durationInFrames={300} fps={30} width={1080} height={1920} />
  <Composition id="LivingRoomWide" component={LivingRoomScene} durationInFrames={300} fps={30} width={1920} height={1080} />
      <Composition id="MinhRoom" component={MinhRoomScene} durationInFrames={780} fps={30} width={1080} height={1920} />
      <Composition id="MinhRoom2" component={MinhRoom2Scene} durationInFrames={1800} fps={30} width={1080} height={1920} />
  <Composition id="ThanottoTest" component={ThanottoTestScene} durationInFrames={120} fps={30} width={1080} height={1350} />
  <Composition id="ThanottoCodeTest" component={ThanottoCodeTestScene} durationInFrames={150} fps={30} width={1080} height={1350} />
  <Composition id="ThanottoHook" component={ThanottoHookScene} durationInFrames={1500} fps={30} width={1920} height={1080} />
  <Composition id="NeighbourCodeTest" component={NeighbourCodeTestScene} durationInFrames={150} fps={30} width={1080} height={1350} />
  <Composition id="ThanottoEp1" component={ThanottoEp1Scene} durationInFrames={EP1_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep2CodeTest" component={Ep2CodeTestScene} durationInFrames={150} fps={30} width={1920} height={1080} />
  <Composition id="ThanottoEp2Demo" component={Ep2DemoScene} durationInFrames={EP2_DEMO_FRAMES} fps={24} width={1920} height={1080} />
  <Composition id="ThanottoEp2" component={Ep2Scene} durationInFrames={EP2_FRAMES} fps={24} width={1920} height={1080} />
  <Composition id="ExprSheet" component={ExprSheetScene} durationInFrames={30} fps={30} width={1920} height={1080} />
  <Composition id="PoseQcSheet" component={PoseQcScene} durationInFrames={6} fps={30} width={1280} height={720} />
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} width={540} height={960} />
  <Composition id="Final08" component={Video} durationInFrames={TOTAL} fps={30} width={864} height={1536} />
  <Composition id="Final15" component={Video} durationInFrames={TOTAL} fps={30} width={1620} height={2880} />
</>);
