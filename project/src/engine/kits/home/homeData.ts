// Pure data for the home kit. The home set dresses the SAME stage footprint as the lab
// kit (back wall z~4, back counter z 4.4..5.15, wall cabinets, bed east, sofa on the lab
// pen's footprint west, foreground sideboard z 8.05..8.65), so its checker solids are the
// lab kit's boxes — the video's solids.ts reuses labSolids() for every main-stage set
// (lab / home / hall) and adds farmSolids() for the offset farmyard.
export {labSolids as homeSolids} from '../lab/labData';
