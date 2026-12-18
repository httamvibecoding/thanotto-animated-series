import {Composition} from 'remotion';
import {TexWall, TexFlat} from './TexLib';

export const TexLibRoot = () => (
  <>
    <Composition id="TexWall" component={TexWall} durationInFrames={1} fps={30}
      width={1080} height={1080} defaultProps={{mat: 'stone-blocks' as const, light: 'sun' as const}} />
    <Composition id="TexFlat" component={TexFlat} durationInFrames={1} fps={30}
      width={1080} height={1080} defaultProps={{mat: 'stone-blocks' as const, view: 'albedo' as const}} />
  </>
);
