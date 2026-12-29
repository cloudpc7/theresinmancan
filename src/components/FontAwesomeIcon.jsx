import Icon from './Icon.jsx';
import { classNames } from '../utils/classNames.js';

// Draws an icon from the @fortawesome/free-...-svg-icons packages. It is decoration: the text beside it says what it means.
// Use this one instead of the component in @fortawesome/react-fontawesome. That brings a drawing engine of about 90 KB
// along, which every visitor would download before the first page shows.
// As tall as the text around it. All icons are equally wide, so they line up in a list; widthAuto keeps the icon's own width.
export default function FontAwesomeIcon({ icon, widthAuto = false, className }) {
  const [width, height, , , shape] = icon.icon;
  return (
    // No size: that would make the browser treat every icon as a square, and squeeze the wide ones.
    <Icon
      size={null}
      viewBox={`0 0 ${width} ${height}`}
      className={classNames('inline-block h-[1em] overflow-visible align-[-0.125em]', widthAuto ? 'w-auto' : 'w-[1.25em]', className)}
    >
      <path d={shape} />
    </Icon>
  );
}
