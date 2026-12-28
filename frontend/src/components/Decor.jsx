/** The looping hairline that runs across the page, traced from the design reference. */
const LOOPS = 'M0 17C8 17 16 15 20 13C25 10 23 3 18 3.5C12 4 14 12 21 13C32 13 40 9 46 6C52 3 54 1 50 0C45-1 42 5 47 9C52 12 62 6 74 4C90 1 105 2 116 9C126 15 128 20 124 22.5C120 24 120 19 127 18C145 17 160 21 175 23C192 24 208 22 217 14C224 8 226 3 221 3C216 3 217 11 225 11C240 12 262 5 280 6C300 7 312 17 330 16C340 15 348 13 356 11';
const RIBBON = 'M175 35.5C190 24 212 25 228 29S262 37 276 21C283 14 285 8 279 6C272 4 266 9 269 12C273 18 290 18 304 15C322 10 336 2 356 0';

const Line = ({ d, box, className }) => (
  <svg className={`flourish ${className}`} viewBox={box} aria-hidden="true" focusable="false"><path d={d} vectorEffect="non-scaling-stroke" /></svg>
);
export const LoopLine = ({ className = '' }) => <Line d={LOOPS} box="0 -1 356 26" className={className} />;
export const RibbonLine = ({ className = '' }) => <Line d={RIBBON} box="0 0 356 37" className={className} />;

export const Chevron = ({ flip }) => (
  <svg viewBox="0 0 11 12" className="chevron" aria-hidden="true"><path d={flip ? 'M1 0.5 10.5 6 1 11.5' : 'M10 0.5 0.5 6 10 11.5'} vectorEffect="non-scaling-stroke" /></svg>
);
export const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon"><rect x="1.5" y="1.5" width="21" height="21" rx="5.5" /><circle cx="12" cy="12" r="5" /><circle cx="17.6" cy="6.4" r=".8" /></svg>
);
export const PinterestIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon"><rect x="1.5" y="1.5" width="21" height="21" rx="5.5" /><path d="M10 19l2.4-10M8.3 12.6C6.5 9 9 6 12.3 6c3 0 4.7 2 4.2 4.8-.5 2.900-2.300 4.200-4 4.100-1 0-1.600-.600-1.900-1.300" /></svg>
);
