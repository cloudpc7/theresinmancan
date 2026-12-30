import { faImage } from '@fortawesome/free-solid-svg-icons';
import FontAwesomeIcon from './FontAwesomeIcon.jsx';
import { classNames } from '../utils/classNames.js';

// The photo of a piece on a dark square. A piece without a photo shows an icon in its place.
// className sets the size, the corners and the space around the photo. faded: for a sold piece in a list.
export default function PiecePhoto({ src, alt, faded = false, className }) {
  return (
    <div className={classNames('grid shrink-0 grid-cols-1 grid-rows-1 place-items-center bg-primary-950 text-primary-300', className)}>
      {src ? (
        <img src={src} alt={alt} width={500} height={500} loading="lazy" className={classNames('size-full object-contain', faded && 'opacity-60')} />
      ) : (
        <FontAwesomeIcon icon={faImage} />
      )}
    </div>
  );
}
