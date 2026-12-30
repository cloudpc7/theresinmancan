import { classNames } from '../utils/classNames.js';

// A glowing resin piece in front of a hero's animal. Pass it to Hero as "piece".
// From lg it stands on a gold line, like the shelf in "Have one made for you". Below lg it sits above the headline.
// Set these in className: --pw is the width of the piece, and the glow grows with it. --cx is where its middle is, from
// the left. --base is the height it stands at, from the bottom.
export default function HeroPiece({ src, alt, width, height, className }) {
  return (
    <div className={classNames('pointer-events-none absolute inset-0 overflow-hidden border-gold-400 lg:border-b-8', className)}>
      <div className="absolute bottom-(--base) left-(--cx) h-[calc(var(--pw)*1.7)] w-[calc(var(--pw)*2.3)] -translate-x-1/2 translate-y-[38%] rounded-full bg-[radial-gradient(closest-side,rgb(255_178_70/0.6),rgb(255_178_70/0.3)_35%,rgb(255_178_70/0.09)_68%,transparent)] mix-blend-screen" />
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="absolute bottom-(--base) left-(--cx) h-auto w-(--pw) max-w-none -translate-x-1/2"
      />
    </div>
  );
}
